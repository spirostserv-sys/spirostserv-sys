import { defineConfig, devices } from '@playwright/test'

// Set BASE_URL to test a deployed site instead of the local build.
const baseURL = process.env.BASE_URL ?? 'http://localhost:4173'

export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL,
    locale: 'en-GB',
    actionTimeout: 5_000,
    trace: 'retain-on-failure',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'phone', use: devices['Pixel 7'], testMatch: 'accessibility.e2e.ts' },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'npm run build && node scripts/serve.mjs',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
      },
})
