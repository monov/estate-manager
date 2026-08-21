import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dev server proxies /api straight to the Express backend so the client
// can call relative paths (see src/api/client.js) in dev and prod alike.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET || 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
