import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative asset paths, so the build also works from a sub-folder (e.g. GitHub Pages).
  base: './',
  plugins: [react(), tailwindcss()],
  // The browser tests in e2e/ run with Playwright.
  test: { include: ['src/**/*.test.ts'] },
})
