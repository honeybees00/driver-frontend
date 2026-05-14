import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

const API_TARGET = 'http://christina.pathway4.click';

export default defineConfig({
  plugins: [react()],
  base: '/',
  server: {
    proxy: {
      '/driver':   { target: API_TARGET, changeOrigin: true },
      '/vehicle':  { target: API_TARGET, changeOrigin: true },
      '/routes':   { target: API_TARGET, changeOrigin: true },
      '/packages': { target: API_TARGET, changeOrigin: true },
    },
  },
})
