import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const certificateDirectory = path.resolve(process.cwd(), 'certs')
const https = fs.existsSync(
  path.join(certificateDirectory, 'localhost-key.pem'),
)
  ? {
      key: fs.readFileSync(
        path.join(certificateDirectory, 'localhost-key.pem'),
      ),
      cert: fs.readFileSync(
        path.join(certificateDirectory, 'localhost-cert.pem'),
      ),
    }
  : undefined

const apiProxyTarget =
  process.env.VITE_API_PROXY_TARGET ??
  (process.env.DOCKER ? 'http://backend:5000' : 'http://localhost:5000')

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    https,
    proxy: {
      '/api': apiProxyTarget,
    },
  },
  preview: { port: 5173 },
})
