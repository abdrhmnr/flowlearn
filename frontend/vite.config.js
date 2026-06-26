import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicon.ico'],
      manifest: {
        name:             'FlowLearn',
        short_name:       'FlowLearn',
        description:      'منصة التعلم والإنتاجية الذكية',
        theme_color:      '#7c3aed',
        background_color: '#0a0a0f',
        display:          'standalone',
        orientation:      'portrait',
        start_url:        '/',
        icons: [
          { src:'icons/icon-192.png', sizes:'192x192', type:'image/png' },
          { src:'icons/icon-512.png', sizes:'512x512', type:'image/png', purpose:'any maskable' },
        ],
      },
    }),
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    proxy: {
      '/api':      { target:'http://localhost:3001', changeOrigin:true },
      '/socket.io':{ target:'http://localhost:3001', ws:true, changeOrigin:true },
    },
  },
})
