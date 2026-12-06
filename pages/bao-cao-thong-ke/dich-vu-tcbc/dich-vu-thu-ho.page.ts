import { expect, Locator, Page } from '@playwright/test';

export class DichVuThuHoPage {
  static readonly PATH = '/pp-report/bc_dich_vu/thu_ho';
  static readonly URL_PATTERN = /\/pp-report\/bc_dich_vu\/thu_ho/;

  readonly page: Page;

  // Date inputs (tùy loại báo cáo sẽ hiển thị "Chọn ngày" hoặc "Từ ngày" / "Đến ngày")
  readonly chonNgayInput: Locator;
  readonly tuNgayInput: Locator;
  readonly denNgayInput: Locator;

  // Buttons (dùng class ổn định vì text trên DOM dùng Unicode tổ hợp NFD)
  readonly timKiemButton: Locator;
  readonly nhapLaiButton: Locator;
  readonly inBaoCaoButton: Locator;
  readonly xuatBaoCaoButton: Locator;

  // Result section
  readonly resultTable: Locator;
  readonly resultRows: Locator;
  readonly totalRecordsText: Locator;

  constructor(page: Page) {
    this.page = page;

    this.chonNgayInput = this.getFormItemByLabel('Chọn ngày').locator('input');
    this.tuNgayInput = this.getFormItemByLabel('Từ ngày').locator('input');
    this.denNgayInput = this.getFormItemByLabel('Đến ngày').locator('input');

    this.timKiemButton = page.locator('button.btn-primary.btn-margin').first();
    this.nhapLaiButton = page.locator('button.btn-custom-report').first();
    this.inBaoCaoButton = page.locator('button', { hasText: 'In báo cáo' }).first();
    this.xuatBaoCaoButton = page.locator('button', { hasText: 'Xuất báo cáo' }).first();

    this.resultTable = page.locator('table').first();
    this.resultRows = page.locator('tbody.ant-table-tbody tr.ant-table-row');
    this.totalRecordsText = page.locator('text=/Tổng số bản ghi:/');
  }

  getFormItemByLabel(label: string): Locator {
    return this.page
      .locator('.ant-form-item')
      .filter({ has: this.page.locator('label', { hasText: new RegExp(`^\\s*${escapeRegex(label)}\\s*$`) }) })
      .first();
  }

  getSelectByLabel(label: string): Locator {
    return this.getFormItemByLabel(label).locator('.ant-select').first();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(DichVuThuHoPage.URL_PATTERN, { timeout: 30000 });
    await expect(this.getSelectByLabel('Loại báo cáo')).toBeVisible({ timeout: 20000 });
    await expect(this.timKiemButton).toBeVisible({ timeout: 15000 });
  }

  async selectDropdownByLabel(label: string, optionText: string): Promise<void> {
    const select = this.getSelectByLabel(label);
    await select.click();

    const searchInput = select.locator('input.ant-select-search__field').first();
    if (await searchInput.isVisible().catch(() => false)) {
      await searchInput.fill(optionText);
    }

    const option = this.page
      .locator('.ant-select-dropdown:visible li[role="option"]')
      .filter({ hasText: optionText })
      .first();
    await option.waitFor({ state: 'visible', timeout: 10000 });
    await option.scrollIntoViewIfNeeded();
    await option.click();
  }

  async selectLoaiBaoCao(reportType: string): Promise<void> {
    await this.selectDropdownByLabel('Loại báo cáo', reportType);
  }

  async selectMaNghiepVu(maNghiepVu: string): Promise<void> {
    await this.selectDropdownByLabel('Mã nghiệp vụ', maNghiepVu);
  }

  async fillDate(dateInput: Locator, dateValue: string): Promise<void> {
    await dateInput.click();
    const calendarContainer = this.page.locator('.ant-calendar-picker-container:visible').first();
    const calendarInput = calendarContainer.locator('input.ant-calendar-input').first();
    if (await calendarInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      await calendarInput.fill('');
      await calendarInput.fill(dateValue);
      await calendarInput.press('Enter');
      await this.page.keyboard.press('Escape');
      await calendarContainer.waitFor({ state: 'hidden', timeout: 5000 }).catch(async () => {
        await this.page.locator('body').click({ position: { x: 10, y: 10 } });
      });
    } else {
      await dateInput.fill(dateValue);
      await dateInput.press('Enter');
    }
    await expect(dateInput).toHaveValue(dateValue, { timeout: 5000 });
  }

  async fillDateFilters(tuNgay?: string, denNgay?: string): Promise<void> {
    if (await this.chonNgayInput.isVisible().catch(() => false)) {
      const targetDate = tuNgay || denNgay;
      if (targetDate) {
        await this.fillDate(this.chonNgayInput, targetDate);
      }
      return;
    }

    if (tuNgay && (await this.tuNgayInput.isVisible().catch(() => false))) {
      await this.fillDate(this.tuNgayInput, tuNgay);
    }
    if (denNgay && (await this.denNgayInput.isVisible().catch(() => false))) {
      await this.fillDate(this.denNgayInput, denNgay);
    }
  }

  async clickSearch(): Promise<void> {
    await this.timKiemButton.click();
    await this.waitForTableLoaded();
  }

  async waitForTableLoaded(): Promise<void> {
    const spinner = this.page.locator('.ant-table-wrapper .ant-spin-spinning');
    await spinner.waitFor({ state: 'hidden', timeout: 20000 }).catch(() => {});
  }

  async getTotalRecordsText(): Promise<string> {
    await expect(this.totalRecordsText).toBeVisible({ timeout: 20000 });
    return (await this.totalRecordsText.innerText()).trim();
  }

  async getTotalRecordsCount(): Promise<number> {
    const text = await this.getTotalRecordsText();
    const match = text.match(/Tổng số bản ghi:\s*([\d.,]+)/i);
    if (!match) {
      throw new Error(`Không đọc được số bản ghi từ chuỗi: "${text}"`);
    }
    return Number(match[1].replace(/[.,]/g, ''));
  }

  async getSelectedDate(): Promise<string> {
    return (await this.chonNgayInput.inputValue()).trim();
  }
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
