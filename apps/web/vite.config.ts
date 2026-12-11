import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";
import { compression } from "vite-plugin-compression2";

export default defineConfig({
  plugins: [
    react(),
    compression({
      algorithms: ["gzip", "brotliCompress"],
    }),
  ],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  server: {
    port: 3000,
    strictPort: true,
    // Same-origin API in dev: /api → wrangler dev. Cookies stay first-party.
    proxy: {
      "/api": { target: "http://localhost:8787", changeOrigin: true },
    },
  },
  build: {
    outDir: "dist",
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (
            id.includes("/react/") ||
            id.includes("/react-dom/") ||
            id.includes("/scheduler/") ||
            id.includes("/react-router")
          ) {
            return "vendor-react";
          }
          if (id.includes("/@tanstack/react-query")) return "vendor-query";
          if (id.includes("/@radix-ui/")) return "vendor-radix";
          if (
            id.includes("/zod/") ||
            id.includes("/clsx/") ||
            id.includes("/zustand/")
          ) {
            return "vendor-shared";
          }
          return undefined;
        },
      },
    },
  },
});
