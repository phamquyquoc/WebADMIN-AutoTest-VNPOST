import { expect, Locator, Page } from '@playwright/test';

export interface SuVuStatusRow {
  rowNumber: number;
  maSuVu: string;
  maGiaoDich: string;
  trangThaiKetQua: string;
}

export class DanhSachSuVuPage {
  static readonly PATH = '/pp-mc/quan_ly_su_vu/danh_sach_su_vu';
  static readonly URL_PATTERN = /\/pp-mc\/quan_ly_su_vu\/danh_sach_su_vu/;

  readonly page: Page;

  // Text inputs
  readonly soThamChieuInput: Locator;
  readonly maSuVuInput: Locator;
  readonly maGiaoDichGocInput: Locator;
  readonly maGiaoDichInput: Locator;

  // Date inputs
  readonly tuNgayInput: Locator;
  readonly denNgayInput: Locator;

  // Buttons
  readonly nhapLaiButton: Locator;
  readonly timKiemButton: Locator;

  // Result table
  readonly resultTable: Locator;
  readonly resultRows: Locator;
  readonly totalRecordsText: Locator;

  constructor(page: Page) {
    this.page = page;

    this.soThamChieuInput = this.getFormItemByLabel('Số tham chiếu').locator('input');
    this.maSuVuInput = this.getFormItemByLabel('Mã sự vụ').locator('input');
    this.maGiaoDichGocInput = this.getFormItemByLabel('Mã giao dịch gốc').locator('input');
    this.maGiaoDichInput = this.getFormItemByLabel('Mã giao dịch').locator('input');

    this.tuNgayInput = this.getFormItemByLabel('Từ ngày').locator('input');
    this.denNgayInput = this.getFormItemByLabel('Đến ngày').locator('input');

    this.nhapLaiButton = page.locator('button', { hasText: 'Nhập lại' }).first();
    this.timKiemButton = page.locator('button', { hasText: 'Tìm kiếm' }).first();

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
    await expect(this.page).toHaveURL(DanhSachSuVuPage.URL_PATTERN, { timeout: 30000 });
    await expect(this.maSuVuInput).toBeVisible({ timeout: 20000 });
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

  async fillDate(dateInput: Locator, dateValue: string): Promise<void> {
    const currentValue = (await dateInput.inputValue()).trim();
    if (currentValue === dateValue) {
      return;
    }

    await dateInput.click();
    const calendarContainer = this.page.locator('.ant-calendar-picker-container:visible').first();
    const calendarInput = calendarContainer.locator('input.ant-calendar-input').first();

    const isEditable =
      (await calendarInput.isVisible({ timeout: 3000 }).catch(() => false)) &&
      (await calendarInput.isEditable().catch(() => false));

    if (isEditable) {
      await calendarInput.fill('');
      await calendarInput.fill(dateValue);
      await calendarInput.press('Enter');
      await this.page.keyboard.press('Escape');
    } else {
      const [dayStr, monthStr, yearStr] = dateValue.split('/');
      const targetDay = Number(dayStr);
      const targetMonth = Number(monthStr);
      const targetYear = Number(yearStr);

      for (let step = 0; step < 36; step++) {
        const yearText = (await calendarContainer.locator('.ant-calendar-year-select').innerText()).trim();
        const monthText = (await calendarContainer.locator('.ant-calendar-month-select').innerText()).trim();
        const displayedYear = Number(yearText.replace(/\D/g, ''));
        const displayedMonth = Number(monthText.replace(/\D/g, ''));

        if (displayedYear === targetYear && displayedMonth === targetMonth) {
          break;
        }
        if (displayedYear > targetYear) {
          await calendarContainer.locator('.ant-calendar-prev-year-btn').click();
        } else if (displayedYear < targetYear) {
          await calendarContainer.locator('.ant-calendar-next-year-btn').click();
        } else if (displayedMonth > targetMonth) {
          await calendarContainer.locator('.ant-calendar-prev-month-btn').click();
        } else {
          await calendarContainer.locator('.ant-calendar-next-month-btn').click();
        }
      }

      const dayCell = calendarContainer
        .locator('td.ant-calendar-cell:not(.ant-calendar-last-month-cell):not(.ant-calendar-next-month-btn-day) .ant-calendar-date')
        .filter({ hasText: new RegExp(`^${targetDay}$`) })
        .first();
      await dayCell.click();
    }

    await calendarContainer.waitFor({ state: 'hidden', timeout: 5000 }).catch(async () => {
      await this.page.keyboard.press('Escape');
    });
    await expect(dateInput).toHaveValue(dateValue, { timeout: 5000 });
  }

  async fillDateRange(tuNgay?: string, denNgay?: string): Promise<void> {
    if (tuNgay) {
      await this.fillDate(this.tuNgayInput, tuNgay);
    }
    if (denNgay) {
      await this.fillDate(this.denNgayInput, denNgay);
    }
  }

  async clickSearch(): Promise<void> {
    await this.timKiemButton.click();
    await this.waitForTableLoaded();
  }

  async clickReset(): Promise<void> {
    await this.nhapLaiButton.click();
  }

  async waitForTableLoaded(): Promise<void> {
    const spinner = this.page.locator('.ant-table-wrapper .ant-spin-spinning');
    await spinner.waitFor({ state: 'hidden', timeout: 20000 }).catch(() => {});
  }

  async getTotalRecordsText(): Promise<string> {
    await expect(this.totalRecordsText).toBeVisible({ timeout: 20000 });
    return (await this.totalRecordsText.innerText()).trim();
  }

  async getResultStatuses(): Promise<SuVuStatusRow[]> {
    await this.waitForTableLoaded();
    return this.page.evaluate(() => {
      // Giữ nguyên toàn bộ th (kể cả cột checkbox đầu tiên) để khớp 1-1 với index td
      const headers = Array.from(document.querySelectorAll('table thead th')).map((th) =>
        (th.textContent || '').trim().toLowerCase()
      );
      const resultStatusIdx = headers.findIndex((h) => h === 'trạng thái kết quả');
      const suVuCodeIdx = headers.findIndex((h) => h === 'mã sự vụ');
      const txCodeIdx = headers.findIndex((h) => h === 'mã giao dịch');

      return Array.from(document.querySelectorAll('tbody.ant-table-tbody tr.ant-table-row')).map((tr, index) => {
        const cells = Array.from(tr.querySelectorAll('td')).map((td) => (td.textContent || '').trim());
        return {
          rowNumber: index + 1,
          maSuVu: suVuCodeIdx >= 0 ? cells[suVuCodeIdx] || '' : '',
          maGiaoDich: txCodeIdx >= 0 ? cells[txCodeIdx] || '' : '',
          trangThaiKetQua: resultStatusIdx >= 0 ? cells[resultStatusIdx] || '' : '',
        };
      });
    });
  }
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
