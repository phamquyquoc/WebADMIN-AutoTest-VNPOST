import { expect, test } from '@playwright/test';
import { Gateway602Page } from '../../pages/cong-thu-ho/gateway602.page';
import { captureScreenshot } from '../../utils/screenshot';

const CORE_TABLE_HEADERS = [
  'STT',
  'Mã giao dịch',
  'Mã nghiệp vụ',
  'Thời gian giao dịch',
  'Giá trị giao dịch (đ)',
  'Trạng thái',
];

test.describe('Cổng thu hộ - Check ảnh hưởng Quản lý giao dịch (STG / PROD) @impact', () => {
  test('IMPACT-CTH-01 - Tải trang Quản lý giao dịch không lỗi runtime/5xx và hiển thị đầy đủ UI cốt lõi', async ({ page }, testInfo) => {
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
    const qlgdPage = await gateway602Page.gotoQuanLyGiaoDich();

    // Bắt lỗi JS runtime trên chính màn hình Quản lý giao dịch (tránh nhiễu ở bước redirect SSO)
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 1. Kiểm tra các ô nhập điều kiện tìm kiếm chính
    await expect(qlgdPage.maGiaoDichInput).toBeVisible();
    await expect(qlgdPage.maGiaoDichMerchantInput).toBeVisible();
    await expect(qlgdPage.maYeuCauInput).toBeVisible();
    await expect(qlgdPage.soThamChieuInput).toBeVisible();
    await expect(qlgdPage.soDienThoaiInput).toBeVisible();
    await expect(qlgdPage.tuNgayInput).toBeVisible();
    await expect(qlgdPage.denNgayInput).toBeVisible();

    // 2. Kiểm tra các dropdown lọc cốt lõi
    for (const label of ['Mã nghiệp vụ', 'Merchant', 'Đối tác cung cấp dịch vụ', 'Dịch vụ', 'Loại giao dịch', 'Lĩnh vực', 'Trạng thái']) {
      await expect(qlgdPage.getSelectByLabel(label)).toBeVisible();
    }

    // 3. Kiểm tra các nút chức năng và bảng kết quả
    await expect(qlgdPage.nhapLaiButton).toBeVisible();
    await expect(qlgdPage.timKiemButton).toBeVisible();
    await expect(qlgdPage.xuatPdfButton).toBeVisible();
    await expect(qlgdPage.xuatExcelButton).toBeVisible();
    await expect(qlgdPage.resultTable).toBeVisible();

    // 4. Kiểm tra các cột quan trọng của bảng kết quả
    const headerRow = qlgdPage.resultTable.locator('thead');
    for (const colName of CORE_TABLE_HEADERS) {
      await expect(headerRow).toContainText(colName);
    }

    await captureScreenshot(
      page,
      testInfo,
      `IMPACT-CTH-QLGD-01-ui-${envName.toLowerCase()}`,
      `[${envName}] Check ảnh hưởng Cổng thu hộ - Giao diện Quản lý giao dịch`
    );

    // 5. Không có lỗi JS runtime hoặc API 5xx
    expect(pageErrors, `Phát hiện lỗi JS runtime trên ${envName}`).toEqual([]);
    expect(serverErrors, `Phát hiện API lỗi 5xx trên ${envName}`).toEqual([]);
  });

  test('IMPACT-CTH-02 - Kiểm tra thao tác Tìm kiếm (theo Mã nghiệp vụ nếu nhập), trạng thái bản ghi và Nhập lại', async ({ page }, testInfo) => {
    const envName = (process.env.TEST_ENV || 'stg').toUpperCase();
    const username = process.env.TEST_USERNAME || '';
    const password = process.env.TEST_PASSWORD || '';
    const otp = process.env.TEST_OTP || '111111';
    const year = process.env.TEST_YEAR || Gateway602Page.DEFAULT_YEAR;
    const maNghiepVu = (process.env.MA_NGHIEP_VU || '').trim();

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
    const qlgdPage = await gateway602Page.gotoQuanLyGiaoDich();

    // 1. Nếu có nhập Mã nghiệp vụ -> chọn trong dropdown trước khi bấm Tìm kiếm
    if (maNghiepVu) {
      await qlgdPage.selectMaNghiepVu(maNghiepVu);
    }

    await qlgdPage.clickSearch();
    await page.waitForTimeout(3000);
    await qlgdPage.waitForTableLoaded();
    await expect(qlgdPage.resultTable).toBeVisible();
    await expect(qlgdPage.totalRecordsText).toBeVisible({ timeout: 20000 });

    // Nếu có kết quả và đã lọc theo Mã nghiệp vụ -> xác nhận dòng đầu khớp Mã nghiệp vụ
    if (maNghiepVu && (await qlgdPage.resultRows.count()) > 0) {
      await expect(qlgdPage.resultRows.first()).toContainText(maNghiepVu);
    }

    const mnvSlug = maNghiepVu ? maNghiepVu.replace(/[^a-zA-Z0-9_-]/g, '_') : 'all';
    await captureScreenshot(
      page,
      testInfo,
      `IMPACT-CTH-QLGD-02-search-${mnvSlug}-${envName.toLowerCase()}`,
      `[${envName}] Check ảnh hưởng Cổng thu hộ - Kết quả tìm kiếm (${maNghiepVu || 'Tất cả'})`
    );

    // 2. Kiểm tra trạng thái tất cả bản ghi trả về phải là "Thành công" (nếu có bản ghi Thất bại / khác Thành công -> FAIL)
    const statusRows = await qlgdPage.getTransactionStatuses();
    const nonSuccessRows = statusRows.filter(
      (row) => row.trangThai.toLowerCase() !== 'thành công'
    );
    expect(
      nonSuccessRows,
      `[${envName}] Phát hiện ${nonSuccessRows.length}/${statusRows.length} bản ghi Cổng thu hộ không ở trạng thái "Thành công":\n` +
        nonSuccessRows
          .map((r) => `  - Dòng #${r.rowNumber} | Mã GD: ${r.maGiaoDich} | Trạng thái: ${r.trangThai}`)
          .join('\n')
    ).toEqual([]);

    // 3. Kiểm tra nút Nhập lại xóa đúng dữ liệu vừa nhập
    await qlgdPage.maGiaoDichInput.fill('IMPACT_CHECK_DUMMY');
    await expect(qlgdPage.maGiaoDichInput).toHaveValue('IMPACT_CHECK_DUMMY');
    await qlgdPage.clickReset();
    await expect(qlgdPage.maGiaoDichInput).toHaveValue('');

    expect(serverErrors, `Phát hiện API lỗi 5xx khi thao tác QLGD Cổng thu hộ trên ${envName}`).toEqual([]);
  });
});

