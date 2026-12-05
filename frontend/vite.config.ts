import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  // DEMO_MODE is read when the frontend is built (from Vercel's or Docker's environment, or the
  // project's root .env file), so the "Try the demo" button is part of the page and appears
  // straight away instead of waiting for the backend to start.
  const env = loadEnv(mode, "..", "");
  const demoMode = ["1", "true", "yes", "on"].includes((env.DEMO_MODE ?? "").trim().toLowerCase());

  return {
    plugins: [react(), tailwindcss()],
    define: { __DEMO_MODE__: JSON.stringify(demoMode) },
    // In dev, requests to /api are forwarded to the FastAPI server.
    server: { port: 5173, proxy: { "/api": "http://localhost:8000" } },
  };
});
