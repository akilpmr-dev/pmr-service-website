import { defineConfig, devices } from "@playwright/test";

/**
 * Browser tests against a PRODUCTION build of this website and the local staging API (e2e/staging):
 * the real partner-id handler on the real database migrations, test data only. Nothing reaches production.
 *
 *   PMR_PLATFORM_DIR=/path/to/pmr-esevai-platform npm run test:e2e
 */
const STAGING = "https://127.0.0.1:54329";
const SITE = "http://localhost:3100";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  timeout: 60_000,
  use: { baseURL: SITE, ignoreHTTPSErrors: true, trace: "off" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 900 } } },
    { name: "tablet", use: { ...devices["Desktop Chrome"], viewport: { width: 820, height: 1180 }, hasTouch: true }, testMatch: /responsive\.spec\.ts/ },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /responsive\.spec\.ts/ },
  ],
  webServer: [
    {
      command: "bash e2e/staging/run.sh",
      url: `${STAGING}/functions/v1/partner-id`,
      ignoreHTTPSErrors: true,
      timeout: 180_000,
      reuseExistingServer: false,
      stdout: "pipe",
      env: { REGISTRATION_OPEN: "false", WEBSITE_ORIGIN: SITE, PORT: "54329" },
    },
    {
      command: "npx next build && npx next start -p 3100",
      url: SITE,
      timeout: 300_000,
      reuseExistingServer: false,
      env: {
        NEXT_PUBLIC_PARTNER_API_URL: `${STAGING}/functions/v1/partner-id`,
        NEXT_PUBLIC_TURNSTILE_SITE_KEY: "e2e-test-site-key",
        NEXT_PUBLIC_REGISTRATION_ENABLED: "true",
      },
    },
  ],
});
