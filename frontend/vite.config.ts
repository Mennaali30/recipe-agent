/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // The FastAPI backend has no CORS middleware, so in development the browser talks to
  // Vite only and Vite forwards /api/* to the backend (the /api prefix is removed).
  const backendUrl = env.VITE_BACKEND_URL || 'http://localhost:8000'

  return {
    plugins: [react(), babel({ presets: [reactCompilerPreset()] }), tailwindcss()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      port: 5173,
      // Temporary HTTPS links for testing on a phone (cloudflared quick tunnel).
      // HTTPS matters: the mock API runs in a service worker, which needs a secure origin.
      allowedHosts: ['.trycloudflare.com'],
      proxy: {
        '/api': {
          target: backendUrl,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      css: false,
      // Node's fetch needs absolute URLs; the mock API matches the same base.
      env: { VITE_API_BASE_URL: 'http://localhost/api' },
    },
  }
})
