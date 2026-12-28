# CampusRD

Frontend de lista de espera en React 19, TypeScript, Vite y Tailwind CSS v4. El backend Java existente sigue gestionando el registro, la verificación OTP, los referidos y las estadísticas.

## Desarrollo local

1. Instala dependencias con `npm install`.
2. Copia `.env.example` a `.env.local`. `VITE_API_URL` apunta por defecto a `http://localhost:8080/api/v1/waitlist`.
3. Inicia el backend Java. En desarrollo, Vite hace proxy de las llamadas al backend para evitar depender de CORS en el navegador.
4. Ejecuta `npm run dev` y abre la URL local que indique Vite (por defecto `http://localhost:5173`).

La interfaz consume `GET /stats`, `POST /register` y `POST /verify`; no implementa ni modifica el backend.

## Publicación en Vercel

1. Importa el repositorio en Vercel y usa Node.js 20.19 o superior. El proyecto compila con `npm run build` y publica `dist/`.
2. `.env.production` configura el backend público actual (`https://campusrd.onrender.com`). En Vercel puedes definir `VITE_API_URL` en Production para reemplazarlo. Se añade `/api/v1/waitlist` automáticamente; también puedes proporcionar esa ruta completa. El build se detiene si la URL efectiva apunta a HTTP/localhost.
3. En Java, permite CORS desde el dominio final de CampusRD para `GET`, `POST` y `OPTIONS`, incluido el encabezado `Content-Type`. El proxy de Vite solo sirve para desarrollo.
4. Confirma que el backend público, el envío de códigos OTP y los límites de solicitudes están operativos antes de abrir el registro.
5. Añade el dominio final en Vercel y actualiza las URL absolutas `og:image` y `twitter:image` si cambia el dominio.

El frontend mantiene las rutas `/privacy` y `/terms` mediante el rewrite de Vercel. El aviso legal incluido es una versión inicial y debe revisarse antes del lanzamiento público.

## Comprobaciones

- `npm run typecheck`
- `VITE_API_URL=https://api.tudominio.do/api/v1/waitlist npm run build`
