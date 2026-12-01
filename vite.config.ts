import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Backend al que se mandan las peticiones a /api en local:
  // - `npm run dev`: el publicado en Render
  // - `npm run dev:local`: el arrancado en este ordenador (http://localhost:3000)
  // - Con un archivo .env con BACKEND_URL=..., el que diga ese archivo
  const env = loadEnv(mode, process.cwd(), '')
  const defaultBackend = mode === 'backend-local' ? 'http://localhost:3000' : 'https://practica-1ev-2daw-backend.onrender.com'
  const BACKEND_URL = env.BACKEND_URL || defaultBackend
  // Las peticiones a /api se mandan al backend (así no hay problemas de CORS). En Vercel lo hace vercel.json
  const proxy = { '/api': { target: BACKEND_URL, changeOrigin: true } }

  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
  }
})
