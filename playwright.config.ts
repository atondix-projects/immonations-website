import { defineConfig, devices } from '@playwright/test'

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
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npm run start:standalone -- --port 3100',
      url: 'http://localhost:3100/de',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      stdout: 'pipe',
      stderr: 'pipe',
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
