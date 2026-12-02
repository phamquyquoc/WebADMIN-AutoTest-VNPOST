import { test } from '@playwright/test';
import { Gateway602Page } from '../../pages/cong-thu-ho/gateway602.page';
import { captureScreenshot } from '../../utils/screenshot';

test.describe('Gateway602 - Cổng thu hộ', () => {
  test('TC01 - Đăng nhập Cổng thu hộ thành công', async ({ page }, testInfo) => {
    const username = process.env.TEST_USERNAME || '';
    const password = process.env.TEST_PASSWORD || '';
    const otp = process.env.TEST_OTP || '111111';
    const application = process.env.TEST_APPLICATION || Gateway602Page.DEFAULT_APPLICATION;
    const year = process.env.TEST_YEAR || Gateway602Page.DEFAULT_YEAR;

    test.skip(
      !username || !password,
      'Chưa cấu hình TEST_USERNAME / TEST_PASSWORD cho môi trường hiện tại'
    );

    const gateway602Page = new Gateway602Page(page);

    // 1. Mở trang đăng nhập và điền đầy đủ thông tin đăng nhập Cổng thu hộ
    await gateway602Page.openLogin();
    await gateway602Page.fillLoginInfo({
      username,
      password,
      application,
      otp,
      year,
    });
    await captureScreenshot(
      page,
      testInfo,
      'Gateway602-01-before-login',
      'Gateway602 - Đã điền thông tin đăng nhập Cổng thu hộ'
    );

    // 2. Click Đăng nhập và xác nhận vào trang chủ Cổng thu hộ
    await gateway602Page.submitLogin();
    await gateway602Page.expectLoggedIn(username);
    await captureScreenshot(
      page,
      testInfo,
      'Gateway602-02-after-login-success',
      'Gateway602 - Đăng nhập Cổng thu hộ thành công'
    );
  });
});

