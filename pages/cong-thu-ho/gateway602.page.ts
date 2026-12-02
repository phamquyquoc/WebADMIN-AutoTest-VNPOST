import { expect, Locator, Page } from '@playwright/test';
import { LoginPage } from '../login/login.page';

export interface Gateway602LoginOptions {
  username: string;
  password: string;
  otp: string;
  application?: string;
  year?: string;
}

export class Gateway602Page {
  static readonly DEFAULT_APPLICATION = 'PP - CỔNG THU HỘ';
  static readonly DEFAULT_YEAR = 'Năm 2026';
  static readonly HOME_URL_PATTERN = /\/ppc-v2\/home/;

  readonly page: Page;
  readonly loginPage: LoginPage;
  readonly header: Locator;
  readonly brandHeading: Locator;
  readonly sidebarMenu: Locator;

  constructor(page: Page) {
    this.page = page;
    this.loginPage = new LoginPage(page);
    this.header = page.locator('header.ant-layout-header');
    this.brandHeading = page.locator('h1', { hasText: 'VIETNAM POST' });
    this.sidebarMenu = page.locator('.ant-layout-sider, aside');
  }

  async openLogin(): Promise<void> {
    await this.loginPage.goto();
  }

  async fillLoginInfo(options: Gateway602LoginOptions): Promise<void> {
    await this.loginPage.fillLoginForm({
      username: options.username,
      password: options.password,
      application: options.application || Gateway602Page.DEFAULT_APPLICATION,
      otp: options.otp,
      year: options.year || Gateway602Page.DEFAULT_YEAR,
    });
  }

  async submitLogin(): Promise<void> {
    await this.loginPage.clickLogin();
  }

  async loginToGateway602(options: Gateway602LoginOptions): Promise<void> {
    await this.openLogin();
    await this.fillLoginInfo(options);
    await this.submitLogin();
    await this.expectLoggedIn(options.username);
  }

  async expectLoggedIn(expectedUsername: string): Promise<void> {
    await expect(this.page).toHaveURL(Gateway602Page.HOME_URL_PATTERN, { timeout: 30000 });
    await expect(this.header).toBeVisible({ timeout: 15000 });
    await expect(this.header).toContainText(expectedUsername);
  }
}

