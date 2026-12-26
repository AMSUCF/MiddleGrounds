import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative URLs work at a Pages project path, a custom domain or localhost.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {fs: {deny: ['.env', '.env.*', '**/.git/**', '**/PXL_*.mp4', '**/PXL_*.jpg', '**/work/**', '**/reference-[03].webp', '**/drawing.webp', '**/walk.mp4', '**/garden-photos-*/**', '**/yard-birds/**', '**/yard-pollinators/**']}}
})
