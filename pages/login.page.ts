import { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly usernameFormItem: Locator;
  readonly passwordFormItem: Locator;
  readonly usernameError: Locator;
  readonly passwordError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('button[type="submit"]', { hasText: 'Đăng nhập' });

    // Ant Design form-item wrappers để scope đúng thông báo lỗi của từng trường
    this.usernameFormItem = page.locator('.ant-form-item').filter({ has: this.usernameInput });
    this.passwordFormItem = page.locator('.ant-form-item').filter({ has: this.passwordInput });

    this.usernameError = this.usernameFormItem.locator('.ant-form-explain');
    this.passwordError = this.passwordFormItem.locator('.ant-form-explain');
  }

  async goto(): Promise<void> {
    await this.page.goto('/auth/login', { waitUntil: 'domcontentloaded' });
    try {
      await this.usernameInput.waitFor({ state: 'visible', timeout: 15000 });
    } catch {
      await this.page.reload({ waitUntil: 'domcontentloaded' });
      await this.usernameInput.waitFor({ state: 'visible', timeout: 30000 });
    }
  }

  async fillUsername(username: string): Promise<void> {
    await this.usernameInput.fill(username);
  }

  async fillPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async clickLogin(): Promise<void> {
    await this.loginButton.click();
  }
}

