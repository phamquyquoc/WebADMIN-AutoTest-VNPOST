import { expect, Locator, Page } from '@playwright/test';
import { LoginPage } from '../login/login.page';
import { DichVuThuHoPage } from './dich-vu-tcbc/dich-vu-thu-ho.page';
import { HoatDongDichVuPage } from './hoat-dong-dich-vu/hoat-dong-dich-vu.page';

export interface BaoCaoThongKeLoginOptions {
  username: string;
  password: string;
  otp: string;
  application?: string;
  year?: string;
}

export class BaoCaoThongKePage {
  static readonly DEFAULT_APPLICATION = 'PP - BÁO CÁO THỐNG KÊ';
  static readonly DEFAULT_YEAR = 'Năm 2026';
  static readonly BASE_PATH = '/pp-report';

  readonly page: Page;
  readonly loginPage: LoginPage;
  readonly sidebar: Locator;
  readonly hoatDongDichVuMenuItem: Locator;
  readonly dichVuTcbcSubmenu: Locator;
  readonly dichVuThuHoMenuItem: Locator;
  readonly hoatDongDichVu: HoatDongDichVuPage;
  readonly dichVuThuHo: DichVuThuHoPage;

  constructor(page: Page) {
    this.page = page;
    this.loginPage = new LoginPage(page);
    this.sidebar = page.locator('.ant-layout-sider');
    this.hoatDongDichVuMenuItem = page
      .locator('.ant-menu-item a[href="/pp-report/bc_hd_dich_vu"]')
      .first();
    this.dichVuTcbcSubmenu = page
      .locator('.ant-menu-submenu-title')
      .filter({ hasText: /Dịch vụ TCBC/i })
      .first();
    this.dichVuThuHoMenuItem = page
      .locator('.ant-menu-item a[href="/pp-report/bc_dich_vu/thu_ho"]')
      .first();
    this.hoatDongDichVu = new HoatDongDichVuPage(page);
    this.dichVuThuHo = new DichVuThuHoPage(page);
  }

  async login(options: BaoCaoThongKeLoginOptions): Promise<void> {
    await this.loginPage.goto();
    await this.loginPage.login({
      username: options.username,
      password: options.password,
      application: options.application || BaoCaoThongKePage.DEFAULT_APPLICATION,
      otp: options.otp,
      year: options.year || BaoCaoThongKePage.DEFAULT_YEAR,
    });
    await this.page.waitForURL(/\/(pp-report|ppc-v2)\//, { timeout: 30000 });
  }

  async gotoHoatDongDichVu(): Promise<HoatDongDichVuPage> {
    if (!this.page.url().includes(HoatDongDichVuPage.PATH)) {
      if (await this.hoatDongDichVuMenuItem.isVisible().catch(() => false)) {
        await this.hoatDongDichVuMenuItem.click();
      } else {
        await this.page.goto(HoatDongDichVuPage.PATH, { waitUntil: 'domcontentloaded' });
      }
    }
    await expect(this.sidebar).toBeVisible({ timeout: 20000 });
    await this.hoatDongDichVu.expectLoaded();
    return this.hoatDongDichVu;
  }

  async gotoDichVuThuHo(): Promise<DichVuThuHoPage> {
    if (!this.page.url().includes(DichVuThuHoPage.PATH)) {
      if (await this.sidebar.isVisible().catch(() => false)) {
        if (!(await this.dichVuThuHoMenuItem.isVisible().catch(() => false))) {
          await this.dichVuTcbcSubmenu.click().catch(() => {});
        }
        if (await this.dichVuThuHoMenuItem.isVisible().catch(() => false)) {
          await this.dichVuThuHoMenuItem.click();
        } else {
          await this.page.goto(DichVuThuHoPage.PATH, { waitUntil: 'domcontentloaded' });
        }
      } else {
        await this.page.goto(DichVuThuHoPage.PATH, { waitUntil: 'domcontentloaded' });
      }
    }
    await expect(this.sidebar).toBeVisible({ timeout: 20000 });
    await this.dichVuThuHo.expectLoaded();
    return this.dichVuThuHo;
  }
}
