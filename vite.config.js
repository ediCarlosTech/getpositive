import { resolve } from "path";
import { defineConfig } from "vite";

export default defineConfig({
  root: "src/",

  build: {
    outDir: "../dist",
    rollupOptions: {
      input: {
        main: resolve(__dirname, "src/index.html"),
        favorites: resolve(__dirname, "src/favorites.html"),
        scripture: resolve(__dirname, "src/scripture.html"),
        settings: resolve(__dirname, "src/settings.html"),
      },
    },
  },

  server: {
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});
