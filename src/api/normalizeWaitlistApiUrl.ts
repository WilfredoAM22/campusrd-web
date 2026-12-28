const WAITLIST_API_PATH = '/api/v1/waitlist'

export function normalizeWaitlistApiUrl(value: string): string {
  const url = new URL(value)

  if (url.search || url.hash) {
    throw new Error('VITE_API_URL no debe incluir parámetros ni fragmentos.')
  }

  const path = url.pathname.replace(/\/+$/, '')

  if (!path || path === '/') {
    url.pathname = WAITLIST_API_PATH
  } else if (path.endsWith('/api/v1')) {
    url.pathname = `${path}/waitlist`
  } else if (!path.endsWith(WAITLIST_API_PATH)) {
    throw new Error(
      'VITE_API_URL debe ser el dominio del backend o terminar en /api/v1/waitlist.',
    )
  } else {
    url.pathname = path
  }

  return url.toString().replace(/\/+$/, '')
}
