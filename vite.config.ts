import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import { normalizeWaitlistApiUrl } from './src/api/normalizeWaitlistApiUrl'

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const configuredApiUrl = env.VITE_API_URL?.trim()
  const apiUrl = configuredApiUrl || 'http://localhost:8080/api/v1/waitlist'
  let normalizedApiUrl: string

  try {
    normalizedApiUrl = normalizeWaitlistApiUrl(apiUrl)
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? error.message
        : 'VITE_API_URL no es una URL válida.',
    )
  }

  if (command === 'build' && mode === 'production') {
    if (!configuredApiUrl) {
      throw new Error(
        'Configura VITE_API_URL con la URL HTTPS pública del backend antes de generar el build de producción.',
      )
    }

    const productionApiUrl = new URL(normalizedApiUrl)

    if (
      productionApiUrl.protocol !== 'https:' ||
      ['localhost', '127.0.0.1', '0.0.0.0'].includes(productionApiUrl.hostname)
    ) {
      throw new Error('VITE_API_URL debe usar HTTPS y no puede apuntar a localhost.')
    }

  }

  const backendUrl = new URL(normalizedApiUrl)
  const backendPath = backendUrl.pathname.replace(/\/+$/, '')

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      proxy: {
        '/_backend': {
          target: `${backendUrl.protocol}//${backendUrl.host}`,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/_backend/, backendPath),
        },
      },
    },
  }
})
