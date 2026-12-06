# AutoTest VNPOST (DEV / STG / PROD)

Project kiểm thử tự động (E2E AutoTest) sử dụng **Playwright + TypeScript** theo mô hình **Page Object Model (POM)**.

## Các file môi trường

| Môi trường | File cấu hình | Base URL |
| :--- | :--- | :--- |
| **DEV** | `.env.dev` | `https://qtbdvn-dev.postpay.vn` |
| **STG** *(mặc định)* | `.env.stg` | `https://qtbdvn-stg.postpay.vn` |
| **PROD** | `.env.prod` | `https://qtbdvn.postpay.vn` |

> Nếu cần lưu tài khoản/mật khẩu thật mà không commit lên Git, có thể tạo file `.env.dev.local`, `.env.stg.local` hoặc `.env.prod.local` (đã được ignore trong `.gitignore`) để ghi đè biến `TEST_USERNAME` / `TEST_PASSWORD`.

## Cách chạy test theo từng môi trường

```bash
# Chạy headless theo từng môi trường
npm run test:dev
npm run test:stg
npm run test:prod

# Chạy có mở trình duyệt (headed) theo từng môi trường
npm run test:dev:headed
npm run test:stg:headed
npm run test:prod:headed

# Xem báo cáo HTML theo từng môi trường
npm run report:dev
npm run report:stg
npm run report:prod
```

## Chạy bộ Check ảnh hưởng (`tests/impact/`)

```bash
# Chạy toàn bộ folder check ảnh hưởng (terminal sẽ hỏi Mã nghiệp vụ trước khi chạy)
npm run impact:dev
npm run impact:stg
npm run impact:prod

# Chạy có mở trình duyệt (headed)
npm run impact:stg:headed
npm run impact:prod:headed

# Chạy riêng check ảnh hưởng Quản lý giao dịch — Vận hành dịch vụ (VHDV)
npm run impact:vhdv:qlgd:dev
npm run impact:vhdv:qlgd:stg
npm run impact:vhdv:qlgd:prod
# (Thêm :headed để mở trình duyệt, ví dụ: npm run impact:vhdv:qlgd:stg:headed)

# Chạy riêng check ảnh hưởng Quản lý giao dịch — Cổng thu hộ (CTH)
npm run impact:cth:qlgd:dev
npm run impact:cth:qlgd:stg
npm run impact:cth:qlgd:prod
# (Thêm :headed để mở trình duyệt, ví dụ: npm run impact:cth:qlgd:stg:headed)

# Chạy riêng check ảnh hưởng Danh sách sự vụ (Quản lý sự vụ) — Cổng thu hộ (CTH)
npm run impact:cth:qlsv:dssv:dev
npm run impact:cth:qlsv:dssv:stg
npm run impact:cth:qlsv:dssv:prod
# (Thêm :headed để mở trình duyệt, ví dụ: npm run impact:cth:qlsv:dssv:stg:headed)

# Chạy riêng check ảnh hưởng Hoạt động dịch vụ — Báo cáo thống kê (BCTK)
npm run impact:bctk:hddv:dev
npm run impact:bctk:hddv:stg
npm run impact:bctk:hddv:prod
# (Thêm :headed để mở trình duyệt, ví dụ: npm run impact:bctk:hddv:stg:headed)

# Chạy riêng check ảnh hưởng Dịch vụ thu hộ (Dịch vụ TCBC) — Báo cáo thống kê (BCTK)
npm run impact:bctk:dvtcbc:dvth:dev
npm run impact:bctk:dvtcbc:dvth:stg
npm run impact:bctk:dvtcbc:dvth:prod
# (Thêm :headed để mở trình duyệt, ví dụ: npm run impact:bctk:dvtcbc:dvth:stg:headed)

# Truyền thẳng Mã nghiệp vụ trên 1 dòng (không cần chờ hỏi)
npm run impact:vhdv:qlgd:stg -- --ma-nghiep-vu=1311
npm run impact:cth:qlgd:stg -- --ma-nghiep-vu=1311
```

Toàn bộ output được tách riêng theo môi trường (`dev`, `stg`, `prod`) để không ghi đè nhau:
- `test-results/<env>/`
- `playwright-report/<env>/`
- `screenshots/<env>/`

## Tự động chạy trên GitHub Actions

Workflow được cấu hình tại `.github/workflows/playwright.yml`:
- Chỉ chạy thủ công (**Run workflow**) trên tab **Actions** của GitHub với tùy chọn môi trường (`dev` / `stg` / `prod`), bộ test (`all` / `login` / `gateway602` / `quan-ly-giao-dich` / `impact` / `qlgd-impact` / `cth-qlgd-impact`) và `ma_nghiep_vu`.
- Tự động tải lên **Playwright HTML Report** và **Screenshots** ở mục Artifacts sau mỗi lần chạy.

Để chạy các testcase cần đăng nhập (Gateway602, Quản lý giao dịch) với tài khoản riêng cho từng môi trường trên GitHub Actions, tạo 3 **GitHub Environments** (`dev`, `stg`, `prod`) tại **Settings → Environments** và thêm các Secrets sau vào từng environment:
- `TEST_USERNAME`
- `TEST_PASSWORD`
- `TEST_OTP` (ví dụ `111111`)
