import { defineConfig } from "vite";

export default defineConfig({
  server: {
    // Served behind a preview address (any host name).
    allowedHosts: true,
    proxy: {
      "/api": {
        target: process.env.API_URL || "http://127.0.0.1:3080",
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
