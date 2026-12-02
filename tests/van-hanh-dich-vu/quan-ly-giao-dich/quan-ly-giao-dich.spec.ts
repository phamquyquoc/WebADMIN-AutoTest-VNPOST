import { expect, test } from '@playwright/test';
import { VanHanhDichVuPage } from '../../../pages/van-hanh-dich-vu/van-hanh-dich-vu.page';
import { captureScreenshot } from '../../../utils/screenshot';

test.describe('Vận hành dịch vụ - Quản lý giao dịch (Kênh quầy)', () => {
  test('TC01 - Truy cập màn hình Quản lý giao dịch và kiểm tra hiển thị điều kiện tìm kiếm', async ({ page }, testInfo) => {
    const username = process.env.TEST_USERNAME || '';
    const password = process.env.TEST_PASSWORD || '';
    const otp = process.env.TEST_OTP || '111111';
    const year = process.env.TEST_YEAR || VanHanhDichVuPage.DEFAULT_YEAR;

    test.skip(
      !username || !password,
      'Chưa cấu hình TEST_USERNAME / TEST_PASSWORD cho môi trường hiện tại'
    );

    const vhdvPage = new VanHanhDichVuPage(page);

    // 1. Đăng nhập và vào màn hình Quản lý giao dịch (Kênh quầy)
    await vhdvPage.login({ username, password, otp, year });
    const qlgdPage = await vhdvPage.gotoQuanLyGiaoDich();

    // 2. Xác nhận các trường điều kiện tìm kiếm và nút chức năng hiển thị đầy đủ
    await expect(qlgdPage.maGiaoDichInput).toBeVisible();
    await expect(qlgdPage.soDienThoaiInput).toBeVisible();
    await expect(qlgdPage.maYeuCauInput).toBeVisible();
    await expect(qlgdPage.maThuChiHoInput).toBeVisible();
    await expect(qlgdPage.nhapLaiButton).toBeVisible();
    await expect(qlgdPage.timKiemButton).toBeVisible();
    await expect(qlgdPage.xuatExcelButton).toBeVisible();
    await expect(qlgdPage.resultTable).toBeVisible();

    await captureScreenshot(
      page,
      testInfo,
      'VHDV-QLGD-01-loaded',
      'Vận hành dịch vụ - Màn hình Quản lý giao dịch (Kênh quầy)'
    );
  });
});

