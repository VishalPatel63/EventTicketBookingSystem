import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})





// git add .
// git commit -m "Missing required environment variable : MONGODB_URI"
// git push


// git commit -m "test: add failing test for user registration"     # Red
// git commit -m "feat: implement user registration endpoint"        # Green
// git commit -m "refactor: extract validation into a helper"        # Refactor