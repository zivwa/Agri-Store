import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const proxy = { "/api": "http://127.0.0.1:8081" };

export default defineConfig({
  plugins: [react()],
  build: { outDir: "dist" },
  server: { proxy },
  preview: { proxy },
});
