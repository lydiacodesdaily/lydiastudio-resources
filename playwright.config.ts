import { defineConfig } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3872";

export default defineConfig({
  forbidOnly: !!process.env.CI,
  testDir: "./e2e",
  use: { baseURL, screenshot: "only-on-failure" },
  projects: [
    { name: "chrome", use: { browserName: "chromium", channel: "chrome" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: process.env.E2E_BASE_URL ? undefined : {
    command: process.env.CI ? "npm start -- --port 3872" : "npm run dev -- --port 3872",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
