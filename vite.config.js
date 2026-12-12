import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Frontend ke /api aur /uploads wale requests backend (port 4000) ko bhej do
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
})


// git add .
// git commit -m "Now ceate models file like User, Event, Booking"
// git push


// git commit -m "test: add failing test for user registration"     # Red
// git commit -m "feat: implement user registration endpoint"        # Green
// git commit -m "refactor: extract validation into a helper"        # Refactor