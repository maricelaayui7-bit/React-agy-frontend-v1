import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backendUrl = (env.VITE_API_BASE_URL || '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api$/i, '');

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    server: {
      port: 5173,
      ...(backendUrl
        ? {
            proxy: {
              '/api': {
                target: backendUrl,
                changeOrigin: true,
                secure: false,
              },
              '/actuator': {
                target: backendUrl,
                changeOrigin: true,
                secure: false,
              },
            },
          }
        : {}),
    },
  };
})
