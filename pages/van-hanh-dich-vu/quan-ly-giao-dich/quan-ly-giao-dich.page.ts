import { expect, Locator, Page } from '@playwright/test';

export interface QuanLyGiaoDichFilter {
  maGiaoDich?: string;
  soDienThoai?: string;
  maYeuCau?: string;
  maThuChiHo?: string;
  tuNgay?: string;
  denNgay?: string;
  dichVu?: string;
  loaiGiaoDich?: string;
  linhVuc?: string;
  maNghiepVu?: string;
  hinhThucThanhToan?: string;
  trangThai?: string;
  doiTacSuDungDichVu?: string;
  doiTacCungCapDichVu?: string;
  buuDienTinh?: string;
  buuDienXa?: string;
  buuCuc?: string;
}

export interface TransactionStatusRow {
  rowNumber: number;
  maGiaoDich: string;
  trangThai: string;
}

export class QuanLyGiaoDichPage {
  static readonly PATH = '/pp-so/quan_ly_giao_dich';
  static readonly URL_PATTERN = /\/pp-so\/quan_ly_giao_dich/;

  readonly page: Page;

  // Text inputs
  readonly maGiaoDichInput: Locator;
  readonly soDienThoaiInput: Locator;
  readonly maYeuCauInput: Locator;
  readonly maThuChiHoInput: Locator;

  // Date inputs
  readonly tuNgayInput: Locator;
  readonly denNgayInput: Locator;

  // Buttons
  readonly nhapLaiButton: Locator;
  readonly timKiemButton: Locator;
  readonly xuatExcelButton: Locator;

  // Result table
  readonly resultTable: Locator;
  readonly resultRows: Locator;
  readonly totalRecordsText: Locator;

  constructor(page: Page) {
    this.page = page;

    this.maGiaoDichInput = this.getFormItemByLabel('Mã giao dịch').locator('input');
    this.soDienThoaiInput = this.getFormItemByLabel('Số điện thoại').locator('input');
    this.maYeuCauInput = this.getFormItemByLabel('Mã yêu cầu').locator('input');
    this.maThuChiHoInput = this.getFormItemByLabel('Mã thu/ chi hộ').locator('input');

    this.tuNgayInput = this.getFormItemByLabel('Từ ngày').locator('input');
    this.denNgayInput = this.getFormItemByLabel('Đến ngày').locator('input');

    this.nhapLaiButton = page.locator('button', { hasText: 'Nhập lại' }).first();
    this.timKiemButton = page.locator('button', { hasText: 'Tìm kiếm' }).first();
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
    await expect(this.page).toHaveURL(QuanLyGiaoDichPage.URL_PATTERN, { timeout: 30000 });
    await expect(this.maGiaoDichInput).toBeVisible({ timeout: 20000 });
    await expect(this.timKiemButton).toBeVisible({ timeout: 15000 });
  }

  async selectDropdownByLabel(label: string, optionText: string): Promise<void> {
    const select = this.getSelectByLabel(label);
    await select.click();

    // Hỗ trợ Ant Design Select có ô tìm kiếm bên trong (như Mã nghiệp vụ, Dịch vụ...)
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

  async fillSearchFilters(filter: QuanLyGiaoDichFilter): Promise<void> {
    if (filter.maGiaoDich !== undefined) await this.maGiaoDichInput.fill(filter.maGiaoDich);
    if (filter.soDienThoai !== undefined) await this.soDienThoaiInput.fill(filter.soDienThoai);
    if (filter.maYeuCau !== undefined) await this.maYeuCauInput.fill(filter.maYeuCau);
    if (filter.maThuChiHo !== undefined) await this.maThuChiHoInput.fill(filter.maThuChiHo);

    if (filter.dichVu) await this.selectDropdownByLabel('Dịch vụ', filter.dichVu);
    if (filter.loaiGiaoDich) await this.selectDropdownByLabel('Loại giao dịch', filter.loaiGiaoDich);
    if (filter.linhVuc) await this.selectDropdownByLabel('Lĩnh vực', filter.linhVuc);
    if (filter.maNghiepVu) await this.selectDropdownByLabel('Mã nghiệp vụ', filter.maNghiepVu);
    if (filter.hinhThucThanhToan) await this.selectDropdownByLabel('Hình thức thanh toán', filter.hinhThucThanhToan);
    if (filter.trangThai) await this.selectDropdownByLabel('Trạng thái', filter.trangThai);
    if (filter.doiTacSuDungDichVu) await this.selectDropdownByLabel('Đối tác sử dụng dịch vụ', filter.doiTacSuDungDichVu);
    if (filter.doiTacCungCapDichVu) await this.selectDropdownByLabel('Đối tác cung cấp dịch vụ', filter.doiTacCungCapDichVu);
    if (filter.buuDienTinh) await this.selectDropdownByLabel('Bưu điện tỉnh', filter.buuDienTinh);
    if (filter.buuDienXa) await this.selectDropdownByLabel('Bưu điện xã', filter.buuDienXa);
    if (filter.buuCuc) await this.selectDropdownByLabel('Bưu cục', filter.buuCuc);
  }

  async clickSearch(): Promise<void> {
    await this.timKiemButton.click();
    await this.waitForTableLoaded();
  }

  async waitForTableLoaded(): Promise<void> {
    const spinner = this.page.locator('.ant-table-wrapper .ant-spin-spinning');
    await spinner.waitFor({ state: 'hidden', timeout: 20000 }).catch(() => {});
  }

  async getTransactionStatuses(): Promise<TransactionStatusRow[]> {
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

