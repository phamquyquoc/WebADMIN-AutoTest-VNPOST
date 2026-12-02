import { expect, test } from '@playwright/test';
import { LoginPage } from '../../pages/login/login.page';
import { captureScreenshot } from '../../utils/screenshot';

test.describe('Trang đăng nhập - Kiểm thử Username và Password', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('TC01 - Kiểm tra hiển thị, validate bắt buộc và nhập dữ liệu cho trường Username', async ({ page }, testInfo) => {
    // 1. Kiểm tra ô Username hiển thị đúng thuộc tính cơ bản
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.usernameInput).toBeEnabled();
    await expect(loginPage.usernameInput).toHaveAttribute('type', 'text');
    await expect(loginPage.usernameInput).toHaveAttribute('placeholder', 'Tài khoản truy cập');

    // 2. Để trống Username và bấm Đăng nhập -> hiển thị lỗi bắt buộc
    await loginPage.clickLogin();
    await expect(loginPage.usernameError).toBeVisible();
    await expect(loginPage.usernameError).toHaveText('Tài khoản là bắt buộc');
    await captureScreenshot(page, testInfo, 'TC01-01-username-empty-error', 'TC01 - Lỗi khi để trống Username');

    // 3. Nhập dữ liệu vào Username và bấm Đăng nhập lại -> nhận đúng giá trị và ẩn thông báo lỗi
    const sampleUsername = 'vnpost_test_user';
    await loginPage.fillUsername(sampleUsername);
    await expect(loginPage.usernameInput).toHaveValue(sampleUsername);
    await loginPage.clickLogin();
    await expect(loginPage.usernameError).toBeHidden();
    await captureScreenshot(page, testInfo, 'TC01-02-username-filled-valid', 'TC01 - Đã nhập Username và ẩn lỗi');
  });

  test('TC02 - Kiểm tra hiển thị, ẩn ký tự, validate bắt buộc và nhập dữ liệu cho trường Password', async ({ page }, testInfo) => {
    // 1. Kiểm tra ô Password hiển thị đúng thuộc tính và có type="password" để ẩn mật khẩu
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeEnabled();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    await expect(loginPage.passwordInput).toHaveAttribute('placeholder', 'Mật khẩu truy cập');

    // 2. Để trống Password và bấm Đăng nhập -> hiển thị lỗi bắt buộc
    await loginPage.clickLogin();
    await expect(loginPage.passwordError).toBeVisible();
    await expect(loginPage.passwordError).toHaveText('Mật khẩu là bắt buộc');
    await captureScreenshot(page, testInfo, 'TC02-01-password-empty-error', 'TC02 - Lỗi khi để trống Password');

    // 3. Nhập dữ liệu vào Password và bấm Đăng nhập lại -> nhận đúng giá trị và ẩn thông báo lỗi
    const samplePassword = 'TestPassword@123';
    await loginPage.fillPassword(samplePassword);
    await expect(loginPage.passwordInput).toHaveValue(samplePassword);
    await loginPage.clickLogin();
    await expect(loginPage.passwordError).toBeHidden();
    await captureScreenshot(page, testInfo, 'TC02-02-password-filled-valid', 'TC02 - Đã nhập Password và ẩn lỗi');
  });
});
