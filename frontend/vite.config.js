import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import { fileURLToPath } from "node:url";
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
          id: "/",
          name: "AXIORA",
          short_name: "AXIORA",
          description: "Cabinet de conseil",
          theme_color: "#0078B5",
          background_color: "#F8FAFC",
          display: "standalone",
          start_url: "/",
          scope: "/",
          lang: "fr",
          icons: [
              {
                  src: "/icon-192.png",
                  sizes: "192x192",
                  type: "image/png"
              },
              {
                  src: "/icon-512.png",
                  sizes: "512x512",
                  type: "image/png"
              }
          ]
      }  
    })
  ],
  server: {
    host: true,
    port: 3000,
    open: true
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
})
