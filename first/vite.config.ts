import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const siteOrigin = process.env.VITE_PUBLIC_URL || process.env.PUBLIC_URL || 'http://localhost:3001'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'site-origin',
      transformIndexHtml(html) {
        return html.replaceAll('__SITE_ORIGIN__', siteOrigin.replace(/\/$/, ''))
      },
    },
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3001',
      '/certificates': 'http://localhost:3001',
      '/resume': 'http://localhost:3001',
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three') || id.includes('@react-three')) return 'three-vendor'
          if (id.includes('node_modules/framer-motion')) return 'motion-vendor'
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) return 'react-vendor'
        },
      },
    },
  },
})
