import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/detect": "http://localhost:8000", "/estimate": "http://localhost:8000" } },
});
