/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/**
 * Content-Security-Policy for the production build only (the dev server injects inline
 * scripts for hot reload). Everything the app loads is bundled, so only our own origin is
 * allowed, plus the API's origin when VITE_API_BASE_URL points to another domain.
 * Inline style attributes are allowed: React sets per-element styles (photos, charts).
 */
function contentSecurityPolicy(apiBaseUrl: string | undefined): Plugin {
  let api = ''
  try {
    if (apiBaseUrl && /^https?:/.test(apiBaseUrl)) api = ' ' + new URL(apiBaseUrl).origin
  } catch {
    api = ''
  }
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src 'self'${api}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')
  return {
    name: 'matbakhak-csp',
    apply: 'build',
    transformIndexHtml: (html) =>
      html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="${policy}" />`,
      ),
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // The FastAPI backend has no CORS middleware, so in development the browser talks to
  // Vite only and Vite forwards /api/* to the backend (the /api prefix is removed).
  const backendUrl = env.VITE_BACKEND_URL || 'http://localhost:8000'
  const apiProxy = {
    '/api': {
      target: backendUrl,
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/api/, ''),
    },
  }

  return {
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
      contentSecurityPolicy(env.VITE_API_BASE_URL),
    ],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      port: 5173,
      // Temporary HTTPS links for testing on a phone (cloudflared quick tunnel).
      // HTTPS matters: the mock API runs in a service worker, which needs a secure origin.
      allowedHosts: ['.trycloudflare.com'],
      proxy: apiProxy,
    },
    // `npm run build && npm run preview`: the fast, bundled version, e.g. behind a tunnel for
    // a demo (the dev server sends hundreds of separate modules, which is slow over a tunnel).
    preview: {
      port: 5173,
      allowedHosts: ['.trycloudflare.com'],
      proxy: apiProxy,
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
