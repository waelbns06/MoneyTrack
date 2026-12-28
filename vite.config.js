import { defineConfig } from "vite";
export default defineConfig({
  esbuild: { jsx: "automatic" },
  build: {
    rollupOptions: {
      output: {
        manualChunks: { charts: ["chart.js"], react: ["react", "react-dom"] },
      },
    },
  },
});
