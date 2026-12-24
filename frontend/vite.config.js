import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // use an empty PostCSS config so Vite does not pick up a postcss.config
  // file from a parent folder (e.g. a stray D:\postcss.config.mjs)
  css: {
    postcss: {},
  },
})
