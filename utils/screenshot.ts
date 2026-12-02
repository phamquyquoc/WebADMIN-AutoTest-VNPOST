import fs from 'fs';
import path from 'path';
import { Page, TestInfo } from '@playwright/test';

export async function captureScreenshot(
  page: Page,
  testInfo: TestInfo,
  fileName: string,
  description?: string
): Promise<string> {
  const testEnv = (process.env.TEST_ENV || 'stg').toLowerCase();
  const screenshotDir = path.join(process.cwd(), 'screenshots', testEnv);
  fs.mkdirSync(screenshotDir, { recursive: true });

  const normalizedName = fileName.endsWith('.png') ? fileName : `${fileName}.png`;
  const filePath = path.join(screenshotDir, normalizedName);

  await page.screenshot({ path: filePath, fullPage: true });
  await testInfo.attach(description || normalizedName, {
    path: filePath,
    contentType: 'image/png',
  });

  return filePath;
}

