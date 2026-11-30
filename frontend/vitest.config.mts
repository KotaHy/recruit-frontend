import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // tsconfig の paths（@/*）を解決する
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
    // e2e/ 配下は Playwright で実行するため対象外にする
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./src/test/setup.ts"],
  },
});
