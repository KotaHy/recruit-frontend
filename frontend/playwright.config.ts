import { defineConfig, devices } from "@playwright/test";

const FRONTEND_URL = "http://localhost:3001";
const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:3000";

/**
 * E2E テストの設定。
 * 実際のバックエンド API（NestJS + SQLite）に接続して、画面操作からデータ保存までを通しで確認する。
 */
export default defineConfig({
  testDir: "./e2e",
  // バックエンドの DB を共有するため、テストは 1 つずつ順番に実行する
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: FRONTEND_URL,
    locale: "ja-JP",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      // デザイン仕様と同じ 1440 × 1024
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 1024 } },
      testIgnore: /mobile\.spec\.ts/,
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
      testMatch: /mobile\.spec\.ts/,
    },
  ],
  // サーバーが起動していなければ自動で起動する（起動済みならそれを使う）
  webServer: [
    {
      command: "npm run start",
      cwd: "..",
      url: `${API_BASE_URL}/content`,
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: "npm run build && npm run start",
      url: FRONTEND_URL,
      reuseExistingServer: true,
      timeout: 300_000,
    },
  ],
});
