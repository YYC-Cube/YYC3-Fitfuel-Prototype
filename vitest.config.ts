import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  test: {
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}", "src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text"],
      include: ["src/App.tsx"],
      exclude: ["src/**/*.d.ts", "src/main.tsx", "**/*.test.*", "**/__tests__/**"],
      thresholds: {"statements": 25, "branches": 25, "functions": 17, "lines": 28},
    },
  },
});
