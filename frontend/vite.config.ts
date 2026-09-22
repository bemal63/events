import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      api: '/src/api',
      app: '/src/app',
      entities: '/src/entities',
      features: '/src/features',
      helpers: '/src/helpers',
      pages: '/src/pages',
      shared: '/src/shared',
      widgets: '/src/widgets'
    }
  }
})
