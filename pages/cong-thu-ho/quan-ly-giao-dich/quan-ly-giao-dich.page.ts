import { expect, Locator, Page } from '@playwright/test';

export interface CongThuHoTransactionStatusRow {
  rowNumber: number;
  maGiaoDich: string;
  trangThai: string;
}

export class CongThuHoQuanLyGiaoDichPage {
  static readonly PATH = '/pp-mc/quan_ly_giao_dich';
  static readonly URL_PATTERN = /\/pp-mc\/quan_ly_giao_dich/;

  readonly page: Page;

  // Text inputs
  readonly maGiaoDichInput: Locator;
  readonly maGiaoDichMerchantInput: Locator;
  readonly maYeuCauInput: Locator;
  readonly soThamChieuInput: Locator;
  readonly soDienThoaiInput: Locator;

  // Date inputs
  readonly tuNgayInput: Locator;
  readonly denNgayInput: Locator;

  // Buttons
  readonly nhapLaiButton: Locator;
  readonly timKiemButton: Locator;
  readonly xuatPdfButton: Locator;
  readonly xuatExcelButton: Locator;

  // Result table
  readonly resultTable: Locator;
  readonly resultRows: Locator;
  readonly totalRecordsText: Locator;

  constructor(page: Page) {
    this.page = page;

    this.maGiaoDichInput = this.getFormItemByLabel('Mã giao dịch').locator('input');
    this.maGiaoDichMerchantInput = this.getFormItemByLabel('Mã giao dịch tại Merchant').locator('input');
    this.maYeuCauInput = this.getFormItemByLabel('Mã yêu cầu').locator('input');
    this.soThamChieuInput = this.getFormItemByLabel('Số tham chiếu').locator('input');
    this.soDienThoaiInput = this.getFormItemByLabel('Số điện thoại').locator('input');

    this.tuNgayInput = this.getFormItemByLabel('Từ ngày').locator('input');
    this.denNgayInput = this.getFormItemByLabel('Đến ngày').locator('input');

    this.nhapLaiButton = page.locator('button', { hasText: 'Nhập lại' }).first();
    this.timKiemButton = page.locator('button', { hasText: 'Tìm kiếm' }).first();
    this.xuatPdfButton = page.locator('button', { hasText: 'Xuất PDF' }).first();
    this.xuatExcelButton = page.locator('button', { hasText: 'Xuất Excel' }).first();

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
    await expect(this.page).toHaveURL(CongThuHoQuanLyGiaoDichPage.URL_PATTERN, { timeout: 30000 });
    await expect(this.maGiaoDichInput).toBeVisible({ timeout: 20000 });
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

  async selectMaNghiepVu(maNghiepVu: string): Promise<void> {
    await this.selectDropdownByLabel('Mã nghiệp vụ', maNghiepVu);
  }

  async clickSearch(): Promise<void> {
    await this.timKiemButton.click();
    await this.waitForTableLoaded();
  }

  async waitForTableLoaded(): Promise<void> {
    const spinner = this.page.locator('.ant-table-wrapper .ant-spin-spinning');
    await spinner.waitFor({ state: 'hidden', timeout: 20000 }).catch(() => {});
  }

  async getTransactionStatuses(): Promise<CongThuHoTransactionStatusRow[]> {
    await this.waitForTableLoaded();
    return this.page.evaluate(() => {
      const headers = Array.from(document.querySelectorAll('table thead th')).map((th) =>
        (th.textContent || '').trim().toLowerCase()
      );
      const statusIdx = headers.findIndex((h) => h === 'trạng thái');
      const codeIdx = headers.findIndex((h) => h === 'mã giao dịch');

      return Array.from(document.querySelectorAll('tbody.ant-table-tbody tr.ant-table-row')).map((tr, index) => {
        const cells = Array.from(tr.querySelectorAll('td')).map((td) => (td.textContent || '').trim());
        return {
          rowNumber: index + 1,
          maGiaoDich: codeIdx >= 0 ? cells[codeIdx] || '' : '',
          trangThai: statusIdx >= 0 ? cells[statusIdx] || '' : '',
        };
      });
    });
  }

  async clickReset(): Promise<void> {
    await this.nhapLaiButton.click();
  }
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

