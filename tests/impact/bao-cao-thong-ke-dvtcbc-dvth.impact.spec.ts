import { expect, test } from '@playwright/test';
import { BaoCaoThongKePage } from '../../pages/bao-cao-thong-ke/bao-cao-thong-ke.page';
import { VanHanhDichVuPage } from '../../pages/van-hanh-dich-vu/van-hanh-dich-vu.page';
import { captureScreenshot } from '../../utils/screenshot';

const CORE_TABLE_HEADERS = [
  'Tên báo cáo',
  'Số lượng',
  'Sản lượng',
  'Tổng tiền (đ)',
  'Cước phí (đ)',
  'Doanh thu được hưởng (đ)',
];

test.describe('Báo cáo thống kê - Check ảnh hưởng Dịch vụ TCBC / Dịch vụ thu hộ (STG / PROD) @impact', () => {
  test('IMPACT-BCTK-DVTH-01 - Tải trang Dịch vụ thu hộ không lỗi runtime/5xx, đầy đủ UI và bấm Tìm kiếm', async ({ page }, testInfo) => {
    const envName = (process.env.TEST_ENV || 'stg').toUpperCase();
    const username = process.env.TEST_USERNAME || '';
    const password = process.env.TEST_PASSWORD || '';
    const otp = process.env.TEST_OTP || '111111';
    const year = process.env.TEST_YEAR || BaoCaoThongKePage.DEFAULT_YEAR;
    const maNghiepVu = (process.env.MA_NGHIEP_VU || '').trim();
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
    const dvthPage = await bctkPage.gotoDichVuThuHo();

    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 1. Kiểm tra đầy đủ các dropdown lọc và ô Chọn ngày
    for (const label of [
      'Loại báo cáo',
      'Bưu điện tỉnh',
      'Bưu điện xã',
      'Bưu cục',
      'Mã nghiệp vụ',
      'Giao dịch viên',
      'Thời điểm giao dịch',
      'Dòng tiền',
    ]) {
      await expect(dvthPage.getSelectByLabel(label)).toBeVisible();
    }
    await expect(dvthPage.chonNgayInput).toBeVisible();

    // 2. Kiểm tra các nút chức năng và bảng kết quả
    await expect(dvthPage.timKiemButton).toBeVisible();
    await expect(dvthPage.inBaoCaoButton).toBeVisible();
    await expect(dvthPage.xuatBaoCaoButton).toBeVisible();
    await expect(dvthPage.resultTable).toBeVisible();

    // 3. Kiểm tra các cột cốt lõi của bảng
    const headerRow = dvthPage.resultTable.locator('thead');
    for (const colName of CORE_TABLE_HEADERS) {
      await expect(headerRow).toContainText(colName);
    }

    // 4. Điền Mã nghiệp vụ & ngày (nếu có nhập), bấm Tìm kiếm để web hiển thị số bản ghi và chụp ảnh
    if (maNghiepVu) {
      await dvthPage.selectMaNghiepVu(maNghiepVu);
    }
    await dvthPage.fillDateFilters(tuNgay, denNgay);
    await dvthPage.clickSearch();
    await page.waitForTimeout(3000);
    await dvthPage.waitForTableLoaded();

    const totalText = await dvthPage.getTotalRecordsText();
    expect(totalText).toMatch(/Tổng số bản ghi:\s*\d+/);

    await captureScreenshot(
      page,
      testInfo,
      `IMPACT-BCTK-DVTH-01-chi-tiet-${envName.toLowerCase()}`,
      `[${envName}] Check ảnh hưởng BCTK Dịch vụ thu hộ - BC chi tiết (${totalText})`
    );

    expect(pageErrors, `Phát hiện lỗi JS runtime trên ${envName}`).toEqual([]);
    expect(serverErrors, `Phát hiện API lỗi 5xx trên ${envName}`).toEqual([]);
  });

  test('IMPACT-BCTK-DVTH-02 - Kiểm tra Tìm kiếm BCTH giao dịch theo ngày (read-only)', async ({ page }, testInfo) => {
    const envName = (process.env.TEST_ENV || 'stg').toUpperCase();
    const username = process.env.TEST_USERNAME || '';
    const password = process.env.TEST_PASSWORD || '';
    const otp = process.env.TEST_OTP || '111111';
    const year = process.env.TEST_YEAR || BaoCaoThongKePage.DEFAULT_YEAR;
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

    const bctkPage = new BaoCaoThongKePage(page);
    await bctkPage.login({ username, password, otp, year });
    const dvthPage = await bctkPage.gotoDichVuThuHo();

    // 1. Chuyển sang "2. BCTH giao dịch theo ngày"
    await dvthPage.selectLoaiBaoCao('2. BCTH giao dịch theo ngày');

    if (maNghiepVu) {
      await dvthPage.selectMaNghiepVu(maNghiepVu);
    }
    await dvthPage.fillDateFilters(tuNgay, denNgay);

    // 2. Bấm Tìm kiếm, chờ 3 giây cho dữ liệu hiển thị đầy đủ và chụp ảnh toàn màn hình
    await dvthPage.clickSearch();
    await page.waitForTimeout(3000);
    await dvthPage.waitForTableLoaded();
    await expect(dvthPage.resultTable).toBeVisible();

    const totalText = await dvthPage.getTotalRecordsText();
    expect(totalText).toMatch(/Tổng số bản ghi:\s*\d+/);

    await captureScreenshot(
      page,
      testInfo,
      `IMPACT-BCTK-DVTH-02-theo-ngay-${envName.toLowerCase()}`,
      `[${envName}] Check ảnh hưởng BCTK Dịch vụ thu hộ - BCTH theo ngày (${totalText})`
    );

    expect(serverErrors, `Phát hiện API lỗi 5xx khi tìm kiếm Dịch vụ thu hộ trên ${envName}`).toEqual([]);
  });

  test('IMPACT-BCTK-DVTH-03 - Đối chiếu số bản ghi Dịch vụ thu hộ (TCBC) bằng số bản ghi Thành công của Quản lý giao dịch (VHDV)', async ({ page }, testInfo) => {
    const envName = (process.env.TEST_ENV || 'stg').toUpperCase();
    const username = process.env.TEST_USERNAME || '';
    const password = process.env.TEST_PASSWORD || '';
    const otp = process.env.TEST_OTP || '111111';
    const year = process.env.TEST_YEAR || BaoCaoThongKePage.DEFAULT_YEAR;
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

    // 1. Vào Dịch vụ thu hộ (Báo cáo thống kê -> Dịch vụ TCBC -> 1. BC chi tiết giao dịch)
    const bctkPage = new BaoCaoThongKePage(page);
    await bctkPage.login({ username, password, otp, year });
    const dvthPage = await bctkPage.gotoDichVuThuHo();

    if (maNghiepVu) {
      await dvthPage.selectMaNghiepVu(maNghiepVu);
    }
    await dvthPage.fillDateFilters(tuNgay, denNgay);
    const targetDate = await dvthPage.getSelectedDate();

    await dvthPage.clickSearch();
    await page.waitForTimeout(3000);
    await dvthPage.waitForTableLoaded();

    const dvthCount = await dvthPage.getTotalRecordsCount();
    await captureScreenshot(
      page,
      testInfo,
      `IMPACT-BCTK-DVTH-03-dvth-${envName.toLowerCase()}`,
      `[${envName}] Đối chiếu - Dịch vụ thu hộ (${targetDate}): ${dvthCount} bản ghi`
    );

    // 2. Chuyển sang Quản lý giao dịch (Vận hành dịch vụ) lọc cùng ngày, Dịch vụ = Hỗ trợ thu hộ, Trạng thái = Thành công
    const vhdvPage = new VanHanhDichVuPage(page);
    const qlgdPage = await vhdvPage.gotoQuanLyGiaoDich();

    await qlgdPage.fillDateRange(targetDate, targetDate);
    await qlgdPage.selectDropdownByLabel('Dịch vụ', 'Hỗ trợ thu hộ');
    await qlgdPage.selectDropdownByLabel('Trạng thái', 'Thành công');
    if (maNghiepVu) {
      await qlgdPage.selectMaNghiepVu(maNghiepVu);
    }

    await qlgdPage.clickSearch();
    await page.waitForTimeout(3000);
    await qlgdPage.waitForTableLoaded();

    const vhdvSuccessCount = await qlgdPage.getTotalRecordsCount();
    await captureScreenshot(
      page,
      testInfo,
      `IMPACT-BCTK-DVTH-03-vhdv-thanh-cong-${envName.toLowerCase()}`,
      `[${envName}] Đối chiếu - QLGD VHDV Thành công (${targetDate}): ${vhdvSuccessCount} bản ghi`
    );

    expect(serverErrors, `Phát hiện API lỗi 5xx khi đối chiếu số bản ghi trên ${envName}`).toEqual([]);

    // 3. Đối chiếu: Số bản ghi Dịch vụ thu hộ === Số bản ghi Thành công của Quản lý giao dịch (VHDV)
    expect(
      dvthCount,
      `[${envName}] Số bản ghi Dịch vụ thu hộ (${dvthCount}) không bằng số bản ghi Thành công tại Quản lý giao dịch VHDV (${vhdvSuccessCount}) [Ngày: ${targetDate}${maNghiepVu ? `, Mã NV: ${maNghiepVu}` : ''}]`
    ).toBe(vhdvSuccessCount);
  });
});
