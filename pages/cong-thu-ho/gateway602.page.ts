import { expect, Locator, Page } from '@playwright/test';
import { LoginPage } from '../login/login.page';
import { CongThuHoQuanLyGiaoDichPage } from './quan-ly-giao-dich/quan-ly-giao-dich.page';
import { DanhSachSuVuPage } from './quan-ly-su-vu/danh-sach-su-vu.page';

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
  readonly quanLyGiaoDichMenuItem: Locator;
  readonly quanLySuVuSubmenu: Locator;
  readonly danhSachSuVuMenuItem: Locator;
  readonly quanLyGiaoDich: CongThuHoQuanLyGiaoDichPage;
  readonly danhSachSuVu: DanhSachSuVuPage;

  constructor(page: Page) {
    this.page = page;
    this.loginPage = new LoginPage(page);
    this.header = page.locator('header.ant-layout-header');
    this.brandHeading = page.locator('h1', { hasText: 'VIETNAM POST' });
    this.sidebarMenu = page.locator('.ant-layout-sider, aside');
    this.quanLyGiaoDichMenuItem = page
      .locator('.ant-menu-item a[href*="/pp-mc/quan_ly_giao_dich"]')
      .first();
    this.quanLySuVuSubmenu = page
      .locator('.ant-menu-submenu-title')
      .filter({ hasText: /Quản lý sự vụ/i })
      .first();
    this.danhSachSuVuMenuItem = page
      .locator('.ant-menu-item a[href*="/pp-mc/quan_ly_su_vu/danh_sach_su_vu"]')
      .first();
    this.quanLyGiaoDich = new CongThuHoQuanLyGiaoDichPage(page);
    this.danhSachSuVu = new DanhSachSuVuPage(page);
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
    await expect(this.header).toContainText(expectedUsername, { ignoreCase: true });
  }

  async gotoQuanLyGiaoDich(): Promise<CongThuHoQuanLyGiaoDichPage> {
    if (await this.quanLyGiaoDichMenuItem.isVisible().catch(() => false)) {
      await this.quanLyGiaoDichMenuItem.click();
    } else {
      await this.page.goto(CongThuHoQuanLyGiaoDichPage.PATH, { waitUntil: 'domcontentloaded' });
    }
    await this.quanLyGiaoDich.expectLoaded();
    return this.quanLyGiaoDich;
  }

  async gotoDanhSachSuVu(): Promise<DanhSachSuVuPage> {
    if (!this.page.url().includes(DanhSachSuVuPage.PATH)) {
      if (await this.sidebarMenu.isVisible().catch(() => false)) {
        if (!(await this.danhSachSuVuMenuItem.isVisible().catch(() => false))) {
          await this.quanLySuVuSubmenu.click().catch(() => {});
        }
        if (await this.danhSachSuVuMenuItem.isVisible().catch(() => false)) {
          await this.danhSachSuVuMenuItem.click();
        } else {
          await this.page.goto(DanhSachSuVuPage.PATH, { waitUntil: 'domcontentloaded' });
        }
      } else {
        await this.page.goto(DanhSachSuVuPage.PATH, { waitUntil: 'domcontentloaded' });
      }
    }
    await this.danhSachSuVu.expectLoaded();
    return this.danhSachSuVu;
  }
}

