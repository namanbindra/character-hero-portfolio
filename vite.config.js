import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base: the same build works at a domain root (Vercel) and under
// /repo-name/ (GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react()],
})
