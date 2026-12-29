import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import themeColors from './src/theme/themeColors.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Gives every stylesheet a light and a dark theme.
  css: { postcss: { plugins: [themeColors()] } },
  server: {
    port: 4200,
    strictPort: true,
  },
})
