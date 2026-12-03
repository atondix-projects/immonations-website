import { defineConfig, devices } from '@playwright/test'

// E2E_EXTERNAL_SERVER=1 means "a server is already running on the dev port": Playwright then
// starts nothing and only points the projects at http://localhost:3000.
const EXTERNAL_SERVER = Boolean(process.env.E2E_EXTERNAL_SERVER)
const DEV_SERVER_URL = 'http://localhost:3000'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:3100',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(EXTERNAL_SERVER ? { baseURL: DEV_SERVER_URL } : {}),
      },
    },
    // Mobile layout guard only. Other specs set their own mobile viewport via test.use.
    {
      name: 'mobile',
      testMatch: /mobile-layout\.spec\.ts/,
      // iPhone 13 viewport, UA and touch settings on the installed Chromium. The preset's own
      // defaultBrowserType (webkit) is dropped because the WebKit build is not installed here.
      use: {
        ...Object.fromEntries(
          Object.entries(devices['iPhone 13']).filter(([key]) => key !== 'defaultBrowserType'),
        ),
        ...(EXTERNAL_SERVER ? { baseURL: DEV_SERVER_URL } : {}),
      },
    },
  ],
  webServer: EXTERNAL_SERVER
    ? undefined
    : [
        {
          command: 'npm run start:standalone -- --port 3100',
          url: 'http://localhost:3100/de',
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
          stdout: 'pipe',
          stderr: 'pipe',
          env: {
            ANALYTICS_ENABLED: 'true',
            ANALYTICS_ORIGIN: 'http://localhost:3100',
          },
        },
        // Mocked onOffice CRM plus a second server wired to it, for specs that need a
        // live property route. The main server stays unconfigured (see PDF-K-02).
        {
          command: 'node tests/e2e/fixtures/mock-onoffice.mjs',
          url: 'http://localhost:3199/',
          reuseExistingServer: !process.env.CI,
          env: { MOCK_ONOFFICE_PORT: '3199' },
        },
        {
          command: 'npm run start:standalone -- --port 3101',
          url: 'http://localhost:3101/de',
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
          stdout: 'pipe',
          stderr: 'pipe',
          env: {
            ONOFFICE_API_TOKEN: 'e2e',
            ONOFFICE_API_SECRET: 'e2e',
            ONOFFICE_API_URL: 'http://localhost:3199/',
          },
        },
      ],
})
