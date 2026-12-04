import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

const testEnv = (process.env.TEST_ENV || 'stg').toLowerCase();
const envFilePath = path.resolve(__dirname, `.env.${testEnv}`);
const localEnvFilePath = path.resolve(__dirname, `.env.${testEnv}.local`);

if (fs.existsSync(envFilePath)) {
  dotenv.config({ path: envFilePath });
}
if (fs.existsSync(localEnvFilePath)) {
  dotenv.config({ path: localEnvFilePath, override: true });
}

export default defineConfig({
  testDir: './tests',
  outputDir: `test-results/${testEnv}`,
  timeout: 60000,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [['list'], ['html', { outputFolder: `playwright-report/${testEnv}`, open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL || 'https://qtbdvn-stg.postpay.vn',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    ignoreHTTPSErrors: true,
    actionTimeout: 15000,
    navigationTimeout: 45000,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1920, height: 1080 },
      },
    },
  ],
});

