import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

/**
 * La política de seguridad (CSP) de index.html solo deja llamar a la propia web y al backend local.
 * Si la API está en otro sitio (Render, VITE_API_URL), se añade su dirección al compilar; si no, el
 * navegador bloquearía todas las llamadas.
 */
function cspConApi(mode) {
  const env = loadEnv(mode, process.cwd(), '')
  const url = process.env.VITE_API_URL ?? env.VITE_API_URL
  let origen = null
  try { origen = url ? new URL(url).origin : null } catch { origen = null }
  return {
    name: 'csp-con-api',
    transformIndexHtml(html) {
      if (!origen) return html
      return html.replace(/connect-src 'self'[^;]*;/, `connect-src 'self' ${origen};`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    cspConApi(mode),
  ],
  server:{
    allowedHosts: ['.ngrok-free.app', '.ngrok-free.app:5173', "matrilaterally-granulose-amy.ngrok-free.dev"]
  }
}))
