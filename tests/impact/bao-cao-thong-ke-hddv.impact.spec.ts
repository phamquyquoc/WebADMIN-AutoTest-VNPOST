import { expect, test } from '@playwright/test';
import { BaoCaoThongKePage } from '../../pages/bao-cao-thong-ke/bao-cao-thong-ke.page';
import { captureScreenshot } from '../../utils/screenshot';

const CORE_TABLE_HEADERS = [
  'PHẦN THU',
  'PHẦN CHI',
  'Sản lượng',
  'Tổng tiền',
  'Cước cơ bản',
  'Cước DVCT',
  'VAT',
  'Tổng cước',
];

test.describe('Báo cáo thống kê - Check ảnh hưởng Hoạt động dịch vụ (STG / PROD) @impact', () => {
  test('IMPACT-BCTK-01 - Tải trang Hoạt động dịch vụ không lỗi runtime/5xx và hiển thị đầy đủ UI cốt lõi', async ({ page }, testInfo) => {
    const envName = (process.env.TEST_ENV || 'stg').toUpperCase();
    const username = process.env.TEST_USERNAME || '';
    const password = process.env.TEST_PASSWORD || '';
    const otp = process.env.TEST_OTP || '111111';
    const year = process.env.TEST_YEAR || BaoCaoThongKePage.DEFAULT_YEAR;
    const tuNgay = (process.env.TU_NGAY || '').trim();
    const denNgay = (process.env.DEN_NGAY || '').trim();

    test.skip(
      !username || !password,
      `Chưa cấu hình TEST_USERNAME / TEST_PASSWORD cho môi trường ${envName}`
    );

    const pageErrors: string[] = [];
    const serverErrors: string[] = [];

    page.on('response', (res) => {
      if (res.status() >= 500) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    const bctkPage = new BaoCaoThongKePage(page);
    await bctkPage.login({ username, password, otp, year });
    const hddvPage = await bctkPage.gotoHoatDongDichVu();

    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 1. Kiểm tra các dropdown và ô ngày trong Điều kiện tìm kiếm
    for (const label of ['Loại báo cáo', 'Bưu điện tỉnh', 'Bưu điện xã', 'Bưu cục', 'Thời điểm giao dịch', 'Hình thức thanh toán']) {
      await expect(hddvPage.getSelectByLabel(label)).toBeVisible();
    }
    await expect(hddvPage.tuNgayInput).toBeVisible();
    await expect(hddvPage.denNgayInput).toBeVisible();

    // 2. Kiểm tra các nút chức năng và bảng tổng hợp
    await expect(hddvPage.timKiemButton).toBeVisible();
    await expect(hddvPage.inBaoCaoButton).toBeVisible();
    await expect(hddvPage.resultTable).toBeVisible();

    // 3. Kiểm tra các cột cốt lõi của bảng tổng hợp
    const headerRow = hddvPage.resultTable.locator('thead');
    for (const colName of CORE_TABLE_HEADERS) {
      await expect(headerRow).toContainText(colName);
    }

    // 4. Điền Từ ngày / Đến ngày (nếu có nhập), click Tìm kiếm để web hiển thị số bản ghi và chụp ảnh
    await hddvPage.fillDateRange(tuNgay, denNgay);
    await hddvPage.clickSearch();
    await page.waitForTimeout(3000);
    await hddvPage.waitForTableLoaded();
    const totalText = await hddvPage.getTotalRecordsText();
    expect(totalText).toMatch(/Tổng số bản ghi:\s*\d+/);

    await captureScreenshot(
      page,
      testInfo,
      `IMPACT-BCTK-HDDV-01-ui-${envName.toLowerCase()}`,
      `[${envName}] Check ảnh hưởng BCTK - Giao diện Hoạt động dịch vụ (${totalText})`
    );

    expect(pageErrors, `Phát hiện lỗi JS runtime trên ${envName}`).toEqual([]);
    expect(serverErrors, `Phát hiện API lỗi 5xx trên ${envName}`).toEqual([]);
  });

  test('IMPACT-BCTK-02 - Kiểm tra Tìm kiếm báo cáo theo ngày và theo đơn vị (read-only)', async ({ page }, testInfo) => {
    const envName = (process.env.TEST_ENV || 'stg').toUpperCase();
    const username = process.env.TEST_USERNAME || '';
    const password = process.env.TEST_PASSWORD || '';
    const otp = process.env.TEST_OTP || '111111';
    const year = process.env.TEST_YEAR || BaoCaoThongKePage.DEFAULT_YEAR;
    const tuNgay = (process.env.TU_NGAY || '').trim();
    const denNgay = (process.env.DEN_NGAY || '').trim();

    test.skip(
      !username || !password,
      `Chưa cấu hình TEST_USERNAME / TEST_PASSWORD cho môi trường ${envName}`
    );

    const serverErrors: string[] = [];
    page.on('response', (res) => {
      if (res.status() >= 500) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    const bctkPage = new BaoCaoThongKePage(page);
    await bctkPage.login({ username, password, otp, year });
    const hddvPage = await bctkPage.gotoHoatDongDichVu();

    // 1. Điền Từ ngày / Đến ngày (nếu có nhập) và tìm kiếm báo cáo mặc định: BCTH hoạt động dịch vụ theo ngày
    await hddvPage.fillDateRange(tuNgay, denNgay);
    await hddvPage.clickSearch();
    await page.waitForTimeout(3000);
    await hddvPage.waitForTableLoaded();
    await expect(hddvPage.resultTable).toBeVisible();
    await expect(hddvPage.totalRecordsText).toBeVisible({ timeout: 20000 });
    await captureScreenshot(
      page,
      testInfo,
      `IMPACT-BCTK-HDDV-02-theo-ngay-${envName.toLowerCase()}`,
      `[${envName}] Check ảnh hưởng BCTK - BCTH hoạt động dịch vụ theo ngày`
    );

    // 2. Chuyển sang "BCTH hoạt động dịch vụ theo đơn vị" và bấm Tìm kiếm
    await hddvPage.selectLoaiBaoCao('BCTH hoạt động dịch vụ theo đơn vị');
    await hddvPage.clickSearch();
    await page.waitForTimeout(3000);
    await hddvPage.waitForTableLoaded();
    await expect(hddvPage.resultTable).toBeVisible();
    await expect(hddvPage.totalRecordsText).toBeVisible({ timeout: 20000 });
    await captureScreenshot(
      page,
      testInfo,
      `IMPACT-BCTK-HDDV-03-theo-don-vi-${envName.toLowerCase()}`,
      `[${envName}] Check ảnh hưởng BCTK - BCTH hoạt động dịch vụ theo đơn vị`
    );

    expect(serverErrors, `Phát hiện API lỗi 5xx khi tìm kiếm BCTK Hoạt động dịch vụ trên ${envName}`).toEqual([]);
  });
});
