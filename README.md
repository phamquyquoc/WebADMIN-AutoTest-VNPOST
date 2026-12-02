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

Toàn bộ output được tách riêng theo môi trường (`dev`, `stg`, `prod`) để không ghi đè nhau:
- `test-results/<env>/`
- `playwright-report/<env>/`
- `screenshots/<env>/`
