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

  const originalViewport = page.viewportSize();

  try {
    // Đo độ rộng thực tế của bảng (nếu có cuộn ngang) để mở rộng viewport thấy đủ mọi cột (kể cả cột Trạng thái)
    const { requiredWidth, requiredHeight } = await page.evaluate(() => {
      const sider = document.querySelector('.ant-layout-sider') as HTMLElement | null;
      const siderWidth = sider ? sider.getBoundingClientRect().width : 0;

      let maxTableWidth = 0;
      document.querySelectorAll('table').forEach((table) => {
        maxTableWidth = Math.max(maxTableWidth, table.scrollWidth);
      });

      const contentWidth = maxTableWidth > 0 ? Math.ceil(siderWidth + maxTableWidth + 80) : 0;
      const docWidth = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth, contentWidth);
      const docHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);

      return { requiredWidth: docWidth, requiredHeight: docHeight };
    });

    const targetWidth = Math.min(Math.max(originalViewport?.width || 1920, requiredWidth), 3200);
    const targetHeight = originalViewport?.height || 1080;

    if (originalViewport && targetWidth > originalViewport.width) {
      await page.setViewportSize({ width: targetWidth, height: targetHeight });
    }

    // Tạm bung các container cuộn nội bộ (Ant Design layout / table) để chụp đủ cả chiều dọc lẫn chiều ngang
    await page.addStyleTag({
      content: `
        html, body, #app, #root, .ant-layout, .ant-layout-content, .ant-table-wrapper, .ant-table-content, .ant-table-scroll, .ant-table-body {
          height: auto !important;
          max-height: none !important;
          overflow: visible !important;
        }
      `,
    }).then(async (styleHandle) => {
      await page.waitForTimeout(150);
      await page.screenshot({ path: filePath, fullPage: true });
      await styleHandle.evaluate((el) => el.parentNode?.removeChild(el)).catch(() => {});
    });

    void requiredHeight;
  } finally {
    if (originalViewport) {
      await page.setViewportSize(originalViewport).catch(() => {});
    }
  }

  await testInfo.attach(description || normalizedName, {
    path: filePath,
    contentType: 'image/png',
  });

  return filePath;
}
