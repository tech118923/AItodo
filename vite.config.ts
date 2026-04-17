import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, process.cwd(), '')

  // Parse port from environment variable, default to 5173
  const port = parseInt(env.VITE_PORT || '5173', 10)

  return {
    plugins: [react()],
    server: {
      port: port,
      strictPort: false, // Allow Vite to try next available port if specified port is busy
    },
    preview: {
      port: port, // Use same port for preview
    }
  }
})
