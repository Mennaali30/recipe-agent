/** Typed access to the Vite environment variables (see .env.example). */
export const env = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, ''),
  apiKey: import.meta.env.VITE_API_KEY || undefined,
} as const
