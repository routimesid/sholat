import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import path from "path";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      // Use public/manifest.json as the single source of truth (prevents duplicate manifest.webmanifest)
      manifest: false,
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,json,woff2}"],
        // Don't precache Leaflet on initial install; cache it on demand via runtimeCaching
        globIgnores: ["**/vendor-leaflet*"],
        runtimeCaching: [
          {
            urlPattern: /\/assets\/vendor-leaflet.*\.(?:js|css)$/,
            handler: "CacheFirst",
            options: {
              cacheName: "leaflet-assets-cache",
              expiration: { maxEntries: 10, maxAgeSeconds: 86400 * 30 },
            },
          },
          {
            urlPattern: /^https:\/\/equran\.id\/api/,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "quran-api-cache",
              expiration: { maxEntries: 250, maxAgeSeconds: 86400 * 14 },
            },
          },
          {
            urlPattern: /^https:\/\/api\.aladhan\.com/,
            handler: "NetworkFirst",
            options: {
              cacheName: "aladhan-api-cache",
              expiration: { maxEntries: 50, maxAgeSeconds: 86400 },
              networkTimeoutSeconds: 6,
            },
          },
          {
            urlPattern: /^https:\/\/.*\.tile\.openstreetmap\.org\//,
            handler: "CacheFirst",
            options: {
              cacheName: "osm-tiles-cache",
              expiration: { maxEntries: 400, maxAgeSeconds: 86400 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/nominatim\.openstreetmap\.org\//,
            handler: "NetworkFirst",
            options: {
              cacheName: "nominatim-cache",
              expiration: { maxEntries: 80, maxAgeSeconds: 86400 * 7 },
              networkTimeoutSeconds: 6,
            },
          },
          {
            urlPattern: /^https:\/\/(?:cdn\.islamic\.network|cdn\.equran\.id|equran\.nos\.wjv-1\.neo\.id|santrikoding\.com)\/.*\.(?:mp3|ogg|m4a)/,
            handler: "CacheFirst",
            options: {
              cacheName: "quran-audio-cache",
              expiration: { maxEntries: 80, maxAgeSeconds: 86400 * 14 },
              rangeRequests: true,
              cacheableResponse: { statuses: [0, 200, 206] },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, "/");
          if (
            norm.includes("node_modules/react-dom/") ||
            norm.includes("node_modules/react/") ||
            norm.includes("node_modules/scheduler/") ||
            norm.includes("node_modules/react-router")
          ) {
            return "vendor-react";
          }
          if (norm.includes("node_modules/@tanstack/")) {
            return "vendor-query";
          }
          if (norm.includes("node_modules/adhan/")) {
            return "vendor-adhan";
          }
          if (norm.includes("node_modules/zustand/")) {
            return "vendor-zustand";
          }
          if (norm.includes("node_modules/leaflet/")) {
            return "vendor-leaflet";
          }
        },
      },
    },
  },
});
