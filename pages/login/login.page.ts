import { Locator, Page } from '@playwright/test';

export interface LoginCredentials {
  username: string;
  password: string;
  application: string;
  otp: string;
  year?: string;
}

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly applicationSelect: Locator;
  readonly otpInput: Locator;
  readonly yearSelect: Locator;
  readonly loginButton: Locator;
  readonly usernameFormItem: Locator;
  readonly passwordFormItem: Locator;
  readonly usernameError: Locator;
  readonly passwordError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.applicationSelect = page.locator('#clientId');
    this.otpInput = page.locator('#otp');
    this.yearSelect = page.locator('#timeAddress');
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

  async selectApplication(applicationName: string): Promise<void> {
    await this.applicationSelect.click();
    const option = this.page
      .locator('.ant-select-dropdown:visible li[role="option"]')
      .filter({ hasText: applicationName })
      .first();
    await option.waitFor({ state: 'visible', timeout: 10000 });
    await option.scrollIntoViewIfNeeded();
    await option.click();
  }

  async fillOtp(otp: string): Promise<void> {
    await this.otpInput.fill(otp);
  }

  async selectYear(yearLabel: string): Promise<void> {
    await this.yearSelect.click();
    const option = this.page
      .locator('.ant-select-dropdown:visible li[role="option"]')
      .filter({ hasText: yearLabel })
      .first();
    await option.waitFor({ state: 'visible', timeout: 10000 });
    await option.click();
  }

  async clickLogin(): Promise<void> {
    await this.loginButton.click();
  }

  async fillLoginForm(credentials: LoginCredentials): Promise<void> {
    await this.fillUsername(credentials.username);
    await this.fillPassword(credentials.password);
    await this.selectApplication(credentials.application);
    await this.fillOtp(credentials.otp);
    if (credentials.year) {
      await this.selectYear(credentials.year);
    }
  }

  async login(credentials: LoginCredentials): Promise<void> {
    await this.fillLoginForm(credentials);
    await this.clickLogin();
  }
}
