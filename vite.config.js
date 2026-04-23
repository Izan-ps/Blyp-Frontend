import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  server:{
    allowedHosts: ['.ngrok-free.app', '.ngrok-free.app:5173', "matrilaterally-granulose-amy.ngrok-free.dev"]
  }
})
