import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: "localhost",
    port: 3000,
    // Electron 앱에서 접근 가능하도록
    cors: true,
    strictPort: true,
  },
  build: {
    outDir: "dist",
    sourcemap: true,
    // Electron에서 사용할 수 있도록
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },
  // Electron 환경에서 보안 설정
  define: {
    global: "globalThis",
  },
});
