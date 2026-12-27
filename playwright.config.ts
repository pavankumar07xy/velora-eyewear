import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  use: { baseURL: "http://localhost:3005", channel: "chrome", viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce", screenshot: "only-on-failure" },
  webServer: { command: "npm run start -- --port 3005", url: "http://localhost:3005", reuseExistingServer: true },
});
