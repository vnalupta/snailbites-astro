import { defineConfig, devices } from "@playwright/test";

/**
 * Visual comparison: every page in tests/visual.spec.ts is screenshotted on
 * REFERENCE_URL (the live site by default) and on this build, at three
 * widths, and the two are compared pixel by pixel.
 *
 *   npm run build && npm run test:visual
 *   REFERENCE_URL=http://localhost:3000 npm run test:visual   # compare against another copy
 */
const PORT = 4321;

export default defineConfig({
  testDir: "./tests",
  timeout: 90_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...devices["Desktop Chrome"],
    // Lets a local run use an already-installed Chromium instead of downloading one.
    launchOptions: process.env.CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.CHROMIUM_EXECUTABLE }
      : {},
  },
  projects: [
    { name: "phone", use: { viewport: { width: 390, height: 844 } } },
    { name: "tablet", use: { viewport: { width: 768, height: 1024 } } },
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: `npm run preview -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
});
