# API web-shoppee

Tài liệu cho phần frontend. Toàn bộ endpoint nằm dưới `app/api/**/route.ts`, chạy trên Node runtime, đọc/ghi MySQL qua `lib/queries/*` (dùng procedure/function đã có trong `query.sql`).

## 1. Chạy lần đầu

```bash
# .env.local đã được tạo sẵn ở thư mục gốc
# DB_HOST / DB_PORT / DB_USER / DB_PASSWORD / DB_NAME=shop

npm run dev
```

Kiểm tra nhanh DB trước khi làm frontend: mở **http://localhost:3000/api/health**

```json
{ "ok": true, "data": { "status": "up", "database": "shop", "serverVersion": "8.0.xx" } }
```

Nếu lỗi ở đây thì đừng debug frontend — sửa `.env.local` / bật MySQL trước.

> Sau khi sửa `.env.local` hoặc `next.config.ts` phải **restart** `npm run dev`.

## 2. Quy ước chung

**Thành công**

```json
{ "ok": true, "data": <...>, "meta": { "page": 1, "pageSize": 10, "total": 2, "totalPages": 1 } }
```

`meta` chỉ có ở endpoint danh sách.

**Lỗi**

```json
{ "ok": false, "error": { "code": "VALIDATION_ERROR", "message": "Gia_ban_hien_tai phải lớn hơn hoặc bằng 0.01." } }
```

| HTTP | code | Khi nào |
|---|---|---|
| 400 | `VALIDATION_ERROR` | client gửi thiếu/sai; hoặc procedure `SIGNAL` lỗi nghiệp vụ (message tiếng Việt từ SQL) |
| 404 | `NOT_FOUND` | không tìm thấy sản phẩm / cửa hàng |
| 409 | `DUPLICATE`, `CONFLICT` | trùng khoá chính, trùng UNIQUE |
| 409 | `CONSTRAINT` | vi phạm khoá ngoại |
| 503 | `DB_UNAVAILABLE` | không kết nối được MySQL (quên bật MySQL, sai mật khẩu) |
| 500 | `DB_ERROR`, `INTERNAL_ERROR` | lỗi còn lại (đã log ở server) |

Quy ước dữ liệu:

- Tên field **giữ đúng tên cột DB**: `Ma_San_pham`, `Ten_san_pham`, `Gia_ban_hien_tai`, ...
- ID là `CHAR(9)`: `SP0000001`, `SH0000001`, `DM0000003`, `BT0000001`.
- Tiền (`Gia_ban_hien_tai`, `DoanhThu`, ...) là **number**, đơn vị VNĐ. Format hiển thị ở UI.
- Ngày gửi lên dạng `YYYY-MM-DD`.
- Không cache: response có `cache-control: no-store`; mọi route gọi `await connection()`.

## 3. Danh sách endpoint

| Method | Path | Mục đích |
|---|---|---|
| GET | `/api/health` | kiểm tra kết nối MySQL |
| GET | `/api/cua-hang` | danh sách shop (dropdown chọn shop) |
| GET | `/api/danh-muc` | danh sách danh mục (select trong modal) |
| GET | `/api/san-pham` | danh sách sản phẩm + tìm kiếm + phân trang |
| POST | `/api/san-pham` | thêm sản phẩm (+ biến thể đầu tiên) |
| GET | `/api/san-pham/[maSanPham]` | chi tiết sản phẩm + biến thể |
| PATCH | `/api/san-pham/[maSanPham]` | sửa sản phẩm |
| DELETE | `/api/san-pham/[maSanPham]` | xoá sản phẩm |
| GET | `/api/cua-hang/[idCuaHang]/doanh-thu` | doanh thu theo khoảng ngày |
| GET | `/api/thong-ke/top-san-pham` | top sản phẩm theo doanh thu |

---

## 4. Chi tiết

### GET `/api/san-pham`

| Query | Bắt buộc | Mặc định | Ghi chú |
|---|---|---|---|
| `shopId` | ✅ | | `SH0000001` |
| `tuKhoa` | | | tìm theo tên hoặc mã, **không dấu vẫn khớp** (`ao thun` khớp `Áo thun…`) |
| `trangThai` | | | `Đang bán` \| `Hết hàng` \| `Đã ẩn` \| `Tạm ngưng bán` \| `Đang chờ duyệt` \| `Bị khóa` |
| `page` | | `1` | |
| `pageSize` | | `10` | tối đa 100 |

```bash
curl "http://localhost:3000/api/san-pham?shopId=SH0000001&page=1&pageSize=10"
```

```json
{
  "ok": true,
  "data": [
    {
      "Ma_San_pham": "SP0000001",
      "Ten_san_pham": "Áo thun cotton basic",
      "Ten_danh_muc": "Áo",
      "Gia_ban_hien_tai": 150000,
      "So_luong_ton_kho": 80,
      "Trang_thai_san_pham": "Đang bán"
    },
    {
      "Ma_San_pham": "SP0000002",
      "Ten_san_pham": "Quần jeans slim fit",
      "Ten_danh_muc": "Quần",
      "Gia_ban_hien_tai": 450000,
      "So_luong_ton_kho": 35,
      "Trang_thai_san_pham": "Đang bán"
    }
  ],
  "meta": { "page": 1, "pageSize": 10, "total": 2, "totalPages": 1 }
}
```

> `So_luong_ton_kho` là tổng tồn của tất cả biến thể (procedure `SUM`).

### POST `/api/san-pham`

```json
{
  "Ma_San_pham": "SP0000009",
  "Ten_san_pham": "Áo polo nam",
  "Mo_ta_san_pham": "Áo polo cotton, form regular",
  "Gia_ban_hien_tai": 250000,
  "Trang_thai_san_pham": "Đang bán",
  "Ma_Danh_muc": "DM0000003",
  "ID_Cua_hang": "SH0000001",
  "Ma_bien_the": "BT0000009",
  "Mau_sac": "Xanh navy",
  "Kich_co": "L",
  "So_luong_ton_kho": 25
}
```

- `Ma_bien_the`, `Mau_sac`, `Kich_co` bỏ trống được — procedure tự tạo biến thể `B_DEFAULT`.
- `So_luong_ton_kho` mặc định `0`.
- Response: `201` + `{ "ok": true, "data": { "Ma_San_pham": "SP0000009" } }`
- Trùng `Ma_San_pham` → `409` `DUPLICATE`.

### GET `/api/san-pham/SP0000001`

```json
{
  "ok": true,
  "data": {
    "Ma_San_pham": "SP0000001",
    "Ten_san_pham": "Áo thun cotton basic",
    "Mo_ta_san_pham": "Áo thun 100% cotton, form rộng, unisex",
    "Gia_ban_hien_tai": 150000,
    "Trang_thai_san_pham": "Đang bán",
    "Ma_Danh_muc": "DM0000003",
    "ID_Cua_hang": "SH0000001",
    "Ten_danh_muc": "Áo",
    "bienThe": [
      { "Ma_San_pham": "SP0000001", "Ma_bien_the": "BT0000001", "Mau_sac": "Đen", "Kich_co": "M", "So_luong_ton_kho": 50 },
      { "Ma_San_pham": "SP0000001", "Ma_bien_the": "BT0000002", "Mau_sac": "Trắng", "Kich_co": "L", "So_luong_ton_kho": 30 }
    ]
  }
}
```

### PATCH `/api/san-pham/SP0000001`

Gửi **field nào sửa field đó**, field không gửi giữ nguyên (procedure `sp_SuaSanPham` yêu cầu đủ 6 tham số nên server tự merge với dữ liệu hiện tại).

```json
{ "Gia_ban_hien_tai": 165000, "Trang_thai_san_pham": "Tạm ngưng bán" }
```

Response: `200` + chi tiết sản phẩm sau khi sửa (cùng shape với GET ở trên).

### DELETE `/api/san-pham/SP0000001`

Response: `200` + `{ "ok": true, "data": { "Ma_San_pham": "SP0000001" } }`

Các trường hợp **không xoá được** (procedure `SIGNAL`) → `400` kèm message để hiện thẳng lên UI:

- `"Lỗi: Không thể xóa sản phẩm đã phát sinh trong đơn hàng. Hãy chuyển trạng thái sang \"Đã ẩn\" hoặc \"Tạm ngưng bán\"."`
- `"Lỗi: Không thể xóa sản phẩm đã có đánh giá từ khách hàng."`

### GET `/api/danh-muc`

```json
{
  "ok": true,
  "data": [
    { "Ma_Danh_muc": "DM0000003", "Ten_danh_muc": "Áo", "Ma_Danh_muc_Cha": "DM0000001" },
    { "Ma_Danh_muc": "DM0000002", "Ten_danh_muc": "Điện tử", "Ma_Danh_muc_Cha": null }
  ]
}
```

### GET `/api/cua-hang`

Trả mảng `CuaHang` (đủ cột của bảng `Cua_hang`). Dùng để đổ dropdown chọn shop khi demo; mặc định có thể hard-code `SH0000001`.

### GET `/api/cua-hang/SH0000001/doanh-thu?tuNgay=2026-01-01&denNgay=2026-03-31`

```json
{ "ok": true, "data": { "ID_Cua_hang": "SH0000001", "tuNgay": "2026-01-01", "denNgay": "2026-03-31", "DoanhThu": 1250000 } }
```

- Cả 2 ngày đều bắt buộc, dạng `YYYY-MM-DD`, `tuNgay <= denNgay`.
- Chỉ tính đơn `Giao hàng thành công` / `Đã hoàn thành` (theo function `FN_TinhDoanhThuCuaShop`).
- Shop không có đơn trong khoảng → `0`.

### GET `/api/thong-ke/top-san-pham?shopId=SH0000001&minDoanhThu=0&topN=10`

| Query | Bắt buộc | Mặc định |
|---|---|---|
| `shopId` | | bỏ trống = tất cả shop |
| `minDoanhThu` | | `0` |
| `topN` | | `10` (1..100) |

```json
{
  "ok": true,
  "data": [
    {
      "ID_Cua_hang": "SH0000001",
      "Ten_Shop": "Shop Thời Trang Tú",
      "Thu_hang": 1,
      "Ma_San_pham": "SP0000001",
      "Ten_san_pham": "Áo thun cotton basic",
      "So_don_hang": 3,
      "Tong_so_luong_ban": 5,
      "Don_gia_trung_binh": 150000,
      "Tong_doanh_thu": 750000
    }
  ]
}
```

---

## 5. Dùng ở frontend

Đã có helper sẵn: `lib/api/client.ts` (không dính `server-only`, import thoải mái trong `'use client'`).

```tsx
import { apiFetch, buildQuery } from '@/lib/api/client';
import type { SanPhamRow } from '@/types/models';

const { data, meta } = await apiFetch<SanPhamRow[]>(
    `/api/san-pham${buildQuery({ shopId: 'SH0000001', tuKhoa, trangThai, page, pageSize })}`
);
// data: SanPhamRow[], meta: { page, pageSize, total, totalPages }

// POST
await apiFetch('/api/san-pham', { method: 'POST', body: JSON.stringify(body) });

// PATCH
await apiFetch(`/api/san-pham/${maSanPham}`, { method: 'PATCH', body: JSON.stringify({ Gia_ban_hien_tai: 165000 }) });

// DELETE
await apiFetch(`/api/san-pham/${maSanPham}`, { method: 'DELETE' });
```

Lỗi: helper ném `ApiClientError` (`status`, `code`, `message` tiếng Việt) → catch và `message.error(err.message)` là được.

Types dùng chung: `SanPhamRow`, `SanPhamChiTiet`, `DanhMuc`, `CuaHang`, `TopSanPham`, `TRANG_THAI_SAN_PHAM` trong `types/models.ts`.

## 6. Ghi chú thiết kế

- **Tìm kiếm/lọc/phân trang** đang làm trên kết quả `sp_LayDanhSachSanPhamTheoShop` (procedure chỉ nhận mã shop, không có `LIMIT/OFFSET`). Với dữ liệu đồ án là ổn; muốn tối ưu thì thêm `p_Tu_khoa, p_Limit, p_Offset` vào procedure rồi bỏ đoạn filter trong `lib/queries/san-pham.ts`.
- **Thêm sản phẩm** chỉ tạo được 1 biến thể (giới hạn của `sp_ThemSanPham`). Muốn thêm nhiều biến thể cần procedure riêng.
- **Chưa có đăng nhập**: `shopId` lấy từ query string nên ai cũng xem được shop khác. Với đồ án chấp nhận được; nếu cần thì chuyển sang cookie/session.
- Route handler không set `runtime = 'edge'` — `mysql2` cần Node runtime.
- `next.config.ts` có `serverExternalPackages: ['mysql2']` để Next không bundle driver này.
