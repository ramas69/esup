import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target =
    env.VITE_DEV_ESUP_PROXY_TARGET?.replace(/\/$/, '') ||
    'http://localhost:8080'

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/esup-api': {
          target,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/esup-api/, ''),
          // Tomcat esup-signature utilise X-Forwarded-For (application.yml) : si le proxy
          // envoie l’IP du navigateur, hasIpAddress('127.0.0.1') échoue pour /ws/**.
          configure: (proxyServer) => {
            proxyServer.on('proxyReq', (proxyReq) => {
              proxyReq.removeHeader('x-forwarded-for')
              proxyReq.removeHeader('x-forwarded-host')
              proxyReq.removeHeader('x-real-ip')
            })
          },
        },
      },
    },
  }
})
