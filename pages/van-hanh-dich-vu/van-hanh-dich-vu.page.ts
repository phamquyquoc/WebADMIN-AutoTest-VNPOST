import { expect, Locator, Page } from '@playwright/test';
import { LoginPage } from '../login/login.page';
import { QuanLyGiaoDichPage } from './quan-ly-giao-dich/quan-ly-giao-dich.page';

export interface VanHanhDichVuLoginOptions {
  username: string;
  password: string;
  otp: string;
  application?: string;
  year?: string;
}

export class VanHanhDichVuPage {
  static readonly DEFAULT_APPLICATION = 'PP - VẬN HÀNH DỊCH VỤ';
  static readonly DEFAULT_YEAR = 'Năm 2026';
  static readonly BASE_PATH = '/pp-so';
  static readonly URL_PATTERN = /\/pp-so\//;

  readonly page: Page;
  readonly loginPage: LoginPage;
  readonly header: Locator;
  readonly sidebar: Locator;
  readonly quanLyGiaoDichSubmenu: Locator;
  readonly kenhQuayMenuItem: Locator;
  readonly sdkMenuItem: Locator;

  readonly quanLyGiaoDich: QuanLyGiaoDichPage;

  constructor(page: Page) {
    this.page = page;
    this.loginPage = new LoginPage(page);
    this.header = page.locator('header.ant-layout-header');
    this.sidebar = page.locator('.ant-layout-sider');
    this.quanLyGiaoDichSubmenu = page
      .locator('.ant-menu-submenu-title')
      .filter({ hasText: 'Quản lý giao dịch' })
      .first();
    this.kenhQuayMenuItem = page
      .locator('.ant-menu-item a[href="/pp-so/quan_ly_giao_dich"]')
      .first();
    this.sdkMenuItem = page
      .locator('.ant-menu-item a[href="/pp-so/quan_ly_giao_dich_sdk"]')
      .first();

    this.quanLyGiaoDich = new QuanLyGiaoDichPage(page);
  }

  async login(options: VanHanhDichVuLoginOptions): Promise<void> {
    await this.loginPage.goto();
    await this.loginPage.login({
      username: options.username,
      password: options.password,
      application: options.application || VanHanhDichVuPage.DEFAULT_APPLICATION,
      otp: options.otp,
      year: options.year || VanHanhDichVuPage.DEFAULT_YEAR,
    });
    await this.page.waitForURL(/\/(pp-so|ppc-v2)\//, { timeout: 30000 });
  }

  async gotoQuanLyGiaoDich(): Promise<QuanLyGiaoDichPage> {
    if (!this.page.url().includes('/pp-so/')) {
      await this.page.goto(`${VanHanhDichVuPage.BASE_PATH}/quan_ly_giao_dich`, {
        waitUntil: 'domcontentloaded',
      });
    } else if (!this.page.url().includes('/pp-so/quan_ly_giao_dich')) {
      await this.openQuanLyGiaoDichKenhQuay();
    }
    await this.quanLyGiaoDich.expectLoaded();
    return this.quanLyGiaoDich;
  }

  async openQuanLyGiaoDichKenhQuay(): Promise<QuanLyGiaoDichPage> {
    await expect(this.sidebar).toBeVisible({ timeout: 20000 });
    if (!(await this.kenhQuayMenuItem.isVisible())) {
      await this.quanLyGiaoDichSubmenu.click();
    }
    await this.kenhQuayMenuItem.waitFor({ state: 'visible', timeout: 10000 });
    await this.kenhQuayMenuItem.click();
    await this.quanLyGiaoDich.expectLoaded();
    return this.quanLyGiaoDich;
  }

  async openQuanLyGiaoDichSdk(): Promise<void> {
    await expect(this.sidebar).toBeVisible({ timeout: 20000 });
    if (!(await this.sdkMenuItem.isVisible())) {
      await this.quanLyGiaoDichSubmenu.click();
    }
    await this.sdkMenuItem.waitFor({ state: 'visible', timeout: 10000 });
    await this.sdkMenuItem.click();
    await expect(this.page).toHaveURL(/\/pp-so\/quan_ly_giao_dich_sdk/, { timeout: 20000 });
  }
}

