import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/",
  css: {
    preprocessorOptions: {
      scss: {
        api: "modern-compiler"
      }
    }
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    emptyOutDir: true
  },
  server: {
    port: 5173
  }
});
