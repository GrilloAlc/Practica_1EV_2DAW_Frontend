import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Backend al que se mandan las peticiones a /api en local (npm run dev y npm run preview).
  // Por defecto, el publicado en Render. Para usar uno arrancado en tu ordenador, crea un archivo .env con:
  //   BACKEND_URL=http://localhost:3000
  const env = loadEnv(mode, process.cwd(), '')
  const BACKEND_URL = env.BACKEND_URL || 'https://practica-1ev-2daw-backend.onrender.com'
  // Las peticiones a /api se mandan al backend (así no hay problemas de CORS). En Vercel lo hace vercel.json
  const proxy = { '/api': { target: BACKEND_URL, changeOrigin: true } }

  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
  }
})
