import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    proxy: {
      '/clazzs': {
        target: 'http://localhost:8080',
        changeOrigin: true
      },
      '/emps': {
        target: 'http://localhost:8080',
        changeOrigin: true
      },
      '/students': {
        target: 'http://localhost:8080',
        changeOrigin: true
      },
      '/depts': {
        target: 'http://localhost:8080',
        changeOrigin: true
      },
      '/reports': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
})
