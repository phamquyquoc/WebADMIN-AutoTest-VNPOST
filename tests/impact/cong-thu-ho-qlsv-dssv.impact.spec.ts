import { expect, test } from '@playwright/test';
import { Gateway602Page } from '../../pages/cong-thu-ho/gateway602.page';
import { captureScreenshot } from '../../utils/screenshot';

const CORE_TABLE_HEADERS = [
  'STT',
  'Mã sự vụ',
  'Mã giao dịch',
  'Mã nghiệp vụ',
  'Giá trị giao dịch (đ)',
  'Thời gian giao dịch',
  'Trạng thái xử lý',
  'Trạng thái kết quả',
];

const ALLOWED_RESULT_STATUSES = ['thành công', 'chờ thực hiện'];

test.describe('Cổng thu hộ - Check ảnh hưởng Quản lý sự vụ / Danh sách sự vụ (STG / PROD) @impact', () => {
  test('IMPACT-CTH-DSSV-01 - Tải trang Danh sách sự vụ không lỗi runtime/5xx và hiển thị đầy đủ UI cốt lõi', async ({ page }, testInfo) => {
    const envName = (process.env.TEST_ENV || 'stg').toUpperCase();
    const username = process.env.TEST_USERNAME || '';
    const password = process.env.TEST_PASSWORD || '';
    const otp = process.env.TEST_OTP || '111111';
    const year = process.env.TEST_YEAR || Gateway602Page.DEFAULT_YEAR;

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

    const gateway602Page = new Gateway602Page(page);
    await gateway602Page.loginToGateway602({ username, password, otp, year });
    const dssvPage = await gateway602Page.gotoDanhSachSuVu();

    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 1. Kiểm tra các ô nhập và ngày
    await expect(dssvPage.soThamChieuInput).toBeVisible();
    await expect(dssvPage.maSuVuInput).toBeVisible();
    await expect(dssvPage.maGiaoDichGocInput).toBeVisible();
    await expect(dssvPage.maGiaoDichInput).toBeVisible();
    await expect(dssvPage.tuNgayInput).toBeVisible();
    await expect(dssvPage.denNgayInput).toBeVisible();

    // 2. Kiểm tra các dropdown lọc cốt lõi
    for (const label of [
      'Mã nghiệp vụ',
      'Merchant',
      'Dịch vụ',
      'Loại giao dịch',
      'Lĩnh vực kinh doanh',
      'Trạng thái',
      'Đối tác cung cấp dịch vụ',
      'Nguồn tạo sự vụ',
    ]) {
      await expect(dssvPage.getSelectByLabel(label)).toBeVisible();
    }

    // 3. Kiểm tra các nút chức năng và cột bảng cốt lõi
    await expect(dssvPage.nhapLaiButton).toBeVisible();
    await expect(dssvPage.timKiemButton).toBeVisible();
    await expect(dssvPage.resultTable).toBeVisible();

    const headerRow = dssvPage.resultTable.locator('thead');
    for (const colName of CORE_TABLE_HEADERS) {
      await expect(headerRow).toContainText(colName);
    }

    await captureScreenshot(
      page,
      testInfo,
      `IMPACT-CTH-DSSV-01-ui-${envName.toLowerCase()}`,
      `[${envName}] Check ảnh hưởng Cổng thu hộ - Giao diện Danh sách sự vụ`
    );

    expect(pageErrors, `Phát hiện lỗi JS runtime trên ${envName}`).toEqual([]);
    expect(serverErrors, `Phát hiện API lỗi 5xx trên ${envName}`).toEqual([]);
  });

  test('IMPACT-CTH-DSSV-02 - Tìm kiếm theo Mã nghiệp vụ, Từ ngày, Đến ngày và kiểm tra Trạng thái kết quả', async ({ page }, testInfo) => {
    const envName = (process.env.TEST_ENV || 'stg').toUpperCase();
    const username = process.env.TEST_USERNAME || '';
    const password = process.env.TEST_PASSWORD || '';
    const otp = process.env.TEST_OTP || '111111';
    const year = process.env.TEST_YEAR || Gateway602Page.DEFAULT_YEAR;
    const maNghiepVu = (process.env.MA_NGHIEP_VU || '').trim();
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

    const gateway602Page = new Gateway602Page(page);
    await gateway602Page.loginToGateway602({ username, password, otp, year });
    const dssvPage = await gateway602Page.gotoDanhSachSuVu();

    // 1. Nhập Mã nghiệp vụ, Từ ngày, Đến ngày (nếu có nhập)
    if (maNghiepVu) {
      await dssvPage.selectMaNghiepVu(maNghiepVu);
    }
    await dssvPage.fillDateRange(tuNgay, denNgay);

    // 2. Bấm Tìm kiếm, chờ 3 giây cho bảng hiển thị đầy đủ dữ liệu và chụp ảnh toàn màn hình
    await dssvPage.clickSearch();
    await page.waitForTimeout(3000);
    await dssvPage.waitForTableLoaded();
    await expect(dssvPage.resultTable).toBeVisible();

    const totalText = await dssvPage.getTotalRecordsText();
    const mnvSlug = maNghiepVu ? maNghiepVu.replace(/[^a-zA-Z0-9_-]/g, '_') : 'all';
    await captureScreenshot(
      page,
      testInfo,
      `IMPACT-CTH-DSSV-02-search-${mnvSlug}-${envName.toLowerCase()}`,
      `[${envName}] Check ảnh hưởng Danh sách sự vụ - Kết quả tìm kiếm (${maNghiepVu || 'Tất cả'} | ${totalText})`
    );

    // 3. Kiểm tra Trạng thái kết quả:
    //    - "Thành công" hoặc "Chờ thực hiện" -> PASS
    //    - Có ít nhất 1 giao dịch "Thất bại" (hoặc ngoài danh sách hợp lệ) -> FAIL
    const statusRows = await dssvPage.getResultStatuses();
    const failedRows = statusRows.filter((row) => {
      const normalized = row.trangThaiKetQua.trim().toLowerCase();
      return normalized.includes('thất bại') || !ALLOWED_RESULT_STATUSES.includes(normalized);
    });

    expect(
      failedRows,
      `[${envName}] Phát hiện ${failedRows.length}/${statusRows.length} bản ghi có Trạng thái kết quả không đạt (chỉ chấp nhận "Thành công" hoặc "Chờ thực hiện"):\n` +
        failedRows
          .map(
            (r) =>
              `  - Dòng #${r.rowNumber} | Mã sự vụ: ${r.maSuVu} | Mã GD: ${r.maGiaoDich} | Trạng thái kết quả: ${r.trangThaiKetQua}`
          )
          .join('\n')
    ).toEqual([]);

    // 4. Kiểm tra nút Nhập lại
    await dssvPage.maSuVuInput.fill('IMPACT_CHECK_DUMMY');
    await expect(dssvPage.maSuVuInput).toHaveValue('IMPACT_CHECK_DUMMY');
    await dssvPage.clickReset();
    await expect(dssvPage.maSuVuInput).toHaveValue('');

    expect(serverErrors, `Phát hiện API lỗi 5xx khi thao tác Danh sách sự vụ trên ${envName}`).toEqual([]);
  });
});
