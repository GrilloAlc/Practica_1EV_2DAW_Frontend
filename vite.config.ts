import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const defaultBackend = mode === 'backend-local' ? 'http://localhost:3000' : 'https://practica-1ev-2daw-backend.onrender.com'
  const BACKEND_URL = env.BACKEND_URL || defaultBackend
  const proxy = { '/api': { target: BACKEND_URL, changeOrigin: true } }

  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
  }
})
