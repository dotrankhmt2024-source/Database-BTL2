-- ============================================================
-- new_data_mau_v2.sql - Dữ liệu mẫu mới cho BTL2
-- Giữ nguyên thông tin khách hàng/operator/shop/đơn hàng gốc.
--   - SH0000001 có 15 sản phẩm.
--   - SH0000002, SH0000003, SH0000004, SH0000005 mỗi shop 5 sản phẩm.
--   - Tất cả sản phẩm đều xuất hiện trong đơn hàng.
--   - Shop nào cũng có doanh thu (đơn Đã hoàn thành/Giao hàng thành công).
--   - Thêm danh mục DM0000007 "Gia dụng" cho shop SH0000004.
--   - Cuối file tính lại Tong_tien_hang/Tong_thanh_toan.
--   - Giao_dich_thanh_toan đã cập nhật khớp Tong_thanh_toan mới.
--   - Luu đã chỉnh để voucher áp dụng đều được lưu trước ngày đặt,
--     trong thời gian voucher hiệu lực.
-- Chạy:
--   source schema_full.sql
--   source new_data_mau_v2.sql
--   source query.sql
-- ============================================================
USE shop;
SET NAMES utf8mb4;

START TRANSACTION;

-- ------------------------------------------------------------
-- 1. Nguoi_dung
-- ------------------------------------------------------------
INSERT INTO Nguoi_dung (ID_Nguoi_dung, Email, Ho, Ten, Ngay_sinh, Mat_khau, Dia_chi, Loai_nguoi_dung) VALUES
('OP0000001', 'op1@shopee.vn',  'Nguyễn Văn',  'An',   '1985-03-12', 'hash_op01', '12 Lý Thường Kiệt, Q.10, TP.HCM', 'Operator'),
('OP0000002', 'op2@shopee.vn',  'Trần Thị',    'Bích', '1990-07-25', 'hash_op02', '45 Nguyễn Huệ, Q.1, TP.HCM',      'Operator'),
('OP0000003', 'op3@shopee.vn',  'Lê Hoàng',    'Cường','1988-11-02', 'hash_op03', '78 Điện Biên Phủ, Q.3, TP.HCM',   'Operator'),
('OP0000004', 'op4@shopee.vn',  'Phạm Minh',   'Dũng', '1992-01-19', 'hash_op04', '21 Cách Mạng Tháng 8, Q.3, TP.HCM','Operator'),
('OP0000005', 'op5@shopee.vn',  'Võ Thị',      'Em',   '1994-05-30', 'hash_op05', '99 Pasteur, Q.1, TP.HCM',         'Operator'),
('KH0000001', 'kh1@gmail.com',  'Nguyễn Thị',  'Hoa',  '2001-02-14', 'hash_kh01', '5 Nguyễn Trãi, Q.5, TP.HCM',      'End_user'),
('KH0000002', 'kh2@gmail.com',  'Trần Quốc',   'Khánh','1999-08-08', 'hash_kh02', '33 Lê Lợi, Q.1, TP.HCM',          'End_user'),
('KH0000003', 'kh3@gmail.com',  'Lý Thanh',    'Lan',  '2000-12-24', 'hash_kh03', '67 Hai Bà Trưng, Q.3, TP.HCM',    'End_user'),
('KH0000004', 'kh4@gmail.com',  'Đặng Văn',    'Minh', '1998-04-05', 'hash_kh04', '12 Nguyễn Văn Cừ, Q.5, TP.HCM',   'End_user'),
('KH0000005', 'kh5@gmail.com',  'Bùi Thị',     'Ngọc', '2002-09-17', 'hash_kh05', '88 Võ Văn Tần, Q.3, TP.HCM',      'End_user'),
('KH0000006', 'kh6@gmail.com',  'Hồ Anh',      'Phúc', '1997-06-21', 'hash_kh06', '24 Trần Hưng Đạo, Q.5, TP.HCM',   'End_user'),
('SH0000001', 'shop1@shopee.vn','Nguyễn',      'Tú',   '1993-03-03', 'hash_sh01', '100 Tôn Đức Thắng, Q.1, TP.HCM',  'End_user'),
('SH0000002', 'shop2@shopee.vn','Trần',        'Văn',  '1991-10-10', 'hash_sh02', '200 Nguyễn Thị Minh Khai, Q.1, TP.HCM', 'End_user'),
('SH0000003', 'shop3@shopee.vn','Lê',          'Thảo', '1995-12-12', 'hash_sh03', '300 Điện Biên Phủ, Q.3, TP.HCM',  'End_user'),
('SH0000004', 'shop4@shopee.vn','Phan',        'Quý',  '1990-02-02', 'hash_sh04', '400 Lý Thường Kiệt, Q.10, TP.HCM','End_user'),
('SH0000005', 'shop5@shopee.vn','Đỗ',          'Hạnh', '1996-07-07', 'hash_sh05', '500 Cách Mạng Tháng 8, Q.3, TP.HCM', 'End_user');

-- ------------------------------------------------------------
-- 2. Nguoi_dung_So_dien_thoai
-- ------------------------------------------------------------
INSERT INTO Nguoi_dung_So_dien_thoai (So_dien_thoai, ID_Nguoi_dung) VALUES
('0901111111', 'KH0000001'),
('0912222222', 'KH0000001'),
('0903333333', 'KH0000002'),
('0904444444', 'KH0000003'),
('0915555555', 'KH0000003'),
('0906666666', 'SH0000001'),
('0907777777', 'SH0000002'),
('0908888888', 'OP0000001');

-- ------------------------------------------------------------
-- 3. Nha_dieu_hanh
-- ------------------------------------------------------------
INSERT INTO Nha_dieu_hanh (ID_Nha_dieu_hanh) VALUES
('OP0000001'), ('OP0000002'), ('OP0000003'), ('OP0000004'), ('OP0000005');

-- ------------------------------------------------------------
-- 4. Nguoi_dung_cuoi
-- ------------------------------------------------------------
INSERT INTO Nguoi_dung_cuoi (ID_Nguoi_dung_cuoi) VALUES
('KH0000001'), ('KH0000002'), ('KH0000003'), ('KH0000004'), ('KH0000005'), ('KH0000006'),
('SH0000001'), ('SH0000002'), ('SH0000003'), ('SH0000004'), ('SH0000005');

-- ------------------------------------------------------------
-- 5. Khach_hang
-- ------------------------------------------------------------
INSERT INTO Khach_hang (ID_Khach_hang) VALUES
('KH0000001'), ('KH0000002'), ('KH0000003'), ('KH0000004'), ('KH0000005'), ('KH0000006');

-- ------------------------------------------------------------
-- 6. Cua_hang
-- ------------------------------------------------------------
INSERT INTO Cua_hang (ID_Cua_hang, Ten_Shop, Anh_dai_dien_Shop, So_dien_thoai, Dia_chi_Shop, Loai_shop, Mo_ta_Shop, ID_Nha_dieu_hanh) VALUES
('SH0000001', 'Shop Thời Trang Tú',  'https://cdn.shopee.vn/shop/shop1.jpg', '0281111222', '100 Tôn Đức Thắng, Q.1, TP.HCM',  'Thời trang', 'Chuyên áo thun và quần jeans', 'OP0000001'),
('SH0000002', 'Giày Sneaker Văn',    'https://cdn.shopee.vn/shop/shop2.jpg', '0282222333', '200 Nguyễn Thị Minh Khai, Q.1, TP.HCM', 'Giày dép', 'Giày chính hãng, bảo hành 6 tháng', 'OP0000002'),
('SH0000003', 'Công Nghệ Thảo',      'https://cdn.shopee.vn/shop/shop3.jpg', '0283333444', '300 Điện Biên Phủ, Q.3, TP.HCM',  'Điện tử',   'Phụ kiện công nghệ, sạc dự phòng', 'OP0000003'),
('SH0000004', 'Gia Dụng Quý',        'https://cdn.shopee.vn/shop/shop4.jpg', '0284444555', '400 Lý Thường Kiệt, Q.10, TP.HCM','Gia dụng',  'Đồ gia dụng nhà bếp', 'OP0000004'),
('SH0000005', 'Áo Khoác Hạnh',       'https://cdn.shopee.vn/shop/shop5.jpg', '0285555666', '500 Cách Mạng Tháng 8, Q.3, TP.HCM','Thời trang', 'Áo khoác nam nữ', 'OP0000005');

-- ------------------------------------------------------------
-- 7. Shipper
-- ------------------------------------------------------------
INSERT INTO Shipper (Ma_Shipper, Ten_Shipper, So_dien_thoai_Shipper, Giay_phep_lai_xe, CCCD, Bien_so_xe, Loai_phuong_tien) VALUES
('TX0000001', 'Nguyễn Văn Tài',  '0938111222', 'GPLX-001122', '079201001234', '59X1-123.45', 'Xe máy'),
('TX0000002', 'Trần Quốc Huy',   '0938222333', 'GPLX-002233', '079201002345', '59X2-234.56', 'Xe máy'),
('TX0000003', 'Lê Minh Tuấn',    '0938333444', 'GPLX-003344', '079201003456', '51C-345.67',  'Xe tải nhỏ'),
('TX0000004', 'Phạm Thị Hồng',   '0938444555', 'GPLX-004455', '079201004567', '59X3-456.78', 'Xe máy'),
('TX0000005', 'Võ Văn Lực',      '0938555666', 'GPLX-005566', '079201005678', '51D-567.89',  'Xe tải nhỏ');

-- ------------------------------------------------------------
-- 8. Don_hang
-- ------------------------------------------------------------
INSERT INTO Don_hang (Ma_Don_hang, Ngay_dat_don, Phi_van_chuyen, Ma_Shipper, Trang_thai_don, ID_Khach_hang) VALUES
('DH0000001', '2026-10-01 09:15:00', 30000.00, 'TX0000001', 'Đã hoàn thành',        'KH0000001'),
('DH0000002', '2026-10-05 14:30:00', 25000.00, 'TX0000002', 'Đã hoàn thành',        'KH0000002'),
('DH0000003', '2026-10-10 08:00:00', 20000.00, 'TX0000003', 'Đang giao hàng',       'KH0000003'),
('DH0000004', '2026-10-12 19:45:00',     0.00, 'TX0000004', 'Chờ xác nhận',         'KH0000001'),
('DH0000005', '2026-10-15 11:20:00', 15000.00, 'TX0000005', 'Đã hủy',               'KH0000004'),
('DH0000006', '2026-10-18 16:10:00', 30000.00, 'TX0000001', 'Giao hàng thành công', 'KH0000005');

-- ------------------------------------------------------------
-- 9. Giao_dich_thanh_toan (đã cập nhật khớp Tong_thanh_toan mới)
-- ------------------------------------------------------------
INSERT INTO Giao_dich_thanh_toan (Ma_Giao_dich, Phuong_thuc_thanh_toan, So_tien_giao_dich, Ma_Don_hang, Trang_thai_giao_dich) VALUES
('GD0000001', 'Ví điện tử MoMo',  6210000.00, 'DH0000001', 'Thành công'),
('GD0000002', 'Thẻ tín dụng',     5475000.00, 'DH0000002', 'Thành công'),
('GD0000003', 'COD',              1090000.00, 'DH0000003', 'Đang xử lý'),
('GD0000004', 'Thẻ ATM',           1600000.00, 'DH0000004', 'Thất bại'),
('GD0000005', 'Ví điện tử MoMo',  1160000.00, 'DH0000005', 'Đã hủy'),
('GD0000006', 'COD',              4070000.00, 'DH0000006', 'Thành công');

-- ------------------------------------------------------------
-- 10. Danh_muc (thêm DM7 Gia dụng cho SH4)
-- ------------------------------------------------------------
INSERT INTO Danh_muc (Ma_Danh_muc, Ten_danh_muc, Ma_Danh_muc_Cha) VALUES
('DM0000001', 'Thời trang',         NULL),
('DM0000002', 'Điện tử',            NULL),
('DM0000003', 'Áo',                 'DM0000001'),
('DM0000004', 'Quần',               'DM0000001'),
('DM0000005', 'Giày',               'DM0000001'),
('DM0000006', 'Phụ kiện điện tử',   'DM0000002'),
('DM0000007', 'Gia dụng',           NULL);

-- ------------------------------------------------------------
-- 11. San_pham: SH1 15 sản phẩm, SH2-SH5 mỗi shop 5 sản phẩm
-- ------------------------------------------------------------
INSERT INTO San_pham (Ma_San_pham, Ten_san_pham, Mo_ta_san_pham, Gia_ban_hien_tai, Trang_thai_san_pham, Ma_Danh_muc, ID_Cua_hang) VALUES
('SP0000001', 'Áo thun cotton basic',       'Áo thun 100% cotton, form rộng, unisex',       150000.00, 'Đang bán',       'DM0000003', 'SH0000001'),
('SP0000002', 'Quần jeans slim fit',        'Quần jeans co giãn nhẹ, 4 túi',                450000.00, 'Đang bán',       'DM0000004', 'SH0000001'),
('SP0000003', 'Giày sneaker trắng',         'Giày da lộn, đế cao su chống trượt',           890000.00, 'Đang bán',       'DM0000005', 'SH0000002'),
('SP0000004', 'Tai nghe Bluetooth',         'Tai nghe không dây, pin 20 giờ, chống ồn',     650000.00, 'Đang bán',       'DM0000006', 'SH0000003'),
('SP0000005', 'Sạc dự phòng 20000mAh',      'Sạc nhanh 22.5W, 2 cổng USB, màn hình LED',    350000.00, 'Hết hàng',       'DM0000002', 'SH0000003'),
('SP0000006', 'Áo khoác gió 2 lớp',         'Áo khoác chống nước nhẹ, có mũ',               550000.00, 'Đang bán',       'DM0000003', 'SH0000005'),
('SP0000007', 'Áo sơ mi oxford',            'Áo sơ mi cotton pha, form regular, dễ phối đồ',320000.00, 'Đang bán',       'DM0000003', 'SH0000001'),
('SP0000008', 'Áo polo pique',              'Áo polo chất liệu pique, thoáng mát',          280000.00, 'Đang bán',       'DM0000003', 'SH0000001'),
('SP0000009', 'Áo khoác denim',             'Áo khoác denim phong cách, unisex',            520000.00, 'Đang bán',       'DM0000003', 'SH0000001'),
('SP0000010', 'Áo hoodie nỉ',               'Áo hoodie nỉ bông, form rộng',                 380000.00, 'Đang bán',       'DM0000003', 'SH0000001'),
('SP0000011', 'Áo ba lỗ',                   'Áo ba lỗ cotton, phù hợp mặc trong',           120000.00, 'Đang bán',       'DM0000003', 'SH0000001'),
('SP0000012', 'Quần short kaki',            'Quần short kaki co giãn, có 4 túi',            220000.00, 'Đang bán',       'DM0000004', 'SH0000001'),
('SP0000013', 'Quần tây âu',                'Quần tây âu form slim, chất liệu co giãn',     420000.00, 'Đang bán',       'DM0000004', 'SH0000001'),
('SP0000014', 'Quần jogger',                'Quần jogger thể thao, bo gấu',                 260000.00, 'Đang bán',       'DM0000004', 'SH0000001'),
('SP0000015', 'Quần legging',               'Quần legging nữ, co giãn 4 chiều',             180000.00, 'Đang bán',       'DM0000004', 'SH0000001'),
('SP0000016', 'Váy tennis',                 'Váy tennis xếp ly, chất liệu nhẹ',             300000.00, 'Đang bán',       'DM0000001', 'SH0000001'),
('SP0000017', 'Đầm suông',                  'Đầm suông công sở, chất liệu đứng form',       450000.00, 'Đang bán',       'DM0000001', 'SH0000001'),
('SP0000018', 'Áo cardigan',                'Áo cardigan len mỏng, phù hợp thu đông',       350000.00, 'Tạm ngưng bán',  'DM0000003', 'SH0000001'),
('SP0000019', 'Chân váy chữ A',             'Chân váy chữ A, có lót trong',                 280000.00, 'Đã ẩn',          'DM0000001', 'SH0000001'),
('SP0000020', 'Giày chạy bộ Pro',           'Giày chạy bộ đế êm, thoáng khí',              1250000.00, 'Đang bán',       'DM0000005', 'SH0000002'),
('SP0000025', 'Dép sandal',                 'Dép sandal quai ngang, đế cao su',             180000.00, 'Đang bán',       'DM0000005', 'SH0000002'),
('SP0000027', 'Giày lười da',               'Giày lười da bò, đế mềm',                      720000.00, 'Đang bán',       'DM0000005', 'SH0000002'),
('SP0000031', 'Giày trẻ em',                'Giày trẻ em siêu nhẹ, dễ mang',                350000.00, 'Đang bán',       'DM0000005', 'SH0000002'),
('SP0000034', 'Loa Bluetooth mini',         'Loa Bluetooth mini, pin 10 giờ',               750000.00, 'Đang bán',       'DM0000006', 'SH0000003'),
('SP0000035', 'Chuột không dây',            'Chuột không dây 2.4GHz, pin AA',               290000.00, 'Đang bán',       'DM0000006', 'SH0000003'),
('SP0000040', 'Ổ cứng SSD 512GB',           'SSD 512GB NVMe, tốc độ đọc 3500MB/s',         1290000.00, 'Đang bán',       'DM0000002', 'SH0000003'),
('SP0000047', 'Nồi chiên không dầu',        'Nồi chiên không dầu 5L, 1500W',               1590000.00, 'Đang bán',       'DM0000007', 'SH0000004'),
('SP0000048', 'Nồi cơm điện',               'Nồi cơm điện 1.8L, lòng chống dính',           890000.00, 'Đang bán',       'DM0000007', 'SH0000004'),
('SP0000050', 'Chảo chống dính',            'Chảo chống dính 28cm, đáy từ',                 320000.00, 'Đang bán',       'DM0000007', 'SH0000004'),
('SP0000053', 'Bình giữ nhiệt',             'Bình giữ nhiệt 500ml, inox 304',               250000.00, 'Đang bán',       'DM0000007', 'SH0000004'),
('SP0000058', 'Khăn lau bếp',               'Khăn lau bếp sợi microfiber, 5 cái',            60000.00, 'Đang bán',       'DM0000007', 'SH0000004'),
('SP0000062', 'Áo khoác bomber',            'Áo khoác bomber, chất liệu dù',                650000.00, 'Đang bán',       'DM0000003', 'SH0000005'),
('SP0000063', 'Áo khoác dù',                'Áo khoác dù chống nước nhẹ',                   480000.00, 'Đang bán',       'DM0000003', 'SH0000005'),
('SP0000065', 'Áo khoác lông vũ',           'Áo khoác lông vũ siêu nhẹ',                    890000.00, 'Đang bán',       'DM0000003', 'SH0000005'),
('SP0000070', 'Áo phao',                    'Áo phao giữ nhiệt, chống gió',                 950000.00, 'Đang bán',       'DM0000003', 'SH0000005');

-- ------------------------------------------------------------
-- 12. Bien_the_san_pham (12 biến thể gốc)
-- ------------------------------------------------------------
INSERT INTO Bien_the_san_pham (Ma_San_pham, Ma_bien_the, Mau_sac, Kich_co, So_luong_ton_kho) VALUES
('SP0000001', 'BT0000001', 'Đen',   'M', 50),
('SP0000001', 'BT0000002', 'Trắng', 'L', 30),
('SP0000002', 'BT0000003', 'Xanh',  '30', 20),
('SP0000002', 'BT0000004', 'Đen',   '32', 15),
('SP0000003', 'BT0000005', 'Trắng', '40', 10),
('SP0000003', 'BT0000006', 'Đen',   '41',  8),
('SP0000004', 'BT0000007', 'Đen',   'F', 100),
('SP0000004', 'BT0000008', 'Trắng', 'F',  60),
('SP0000005', 'BT0000009', 'Xám',   'F',   0),
('SP0000005', 'BT0000010', 'Trắng', 'F',   0),
('SP0000006', 'BT0000011', 'Be',    'M',  20),
('SP0000006', 'BT0000012', 'Đen',   'L',  20);

-- Sinh 2 biến thể cho các sản phẩm mới được giữ lại.
-- Mã biến thể: BT(2n-1) và BT(2n), ví dụ SP7 -> BT13, BT14.
INSERT INTO Bien_the_san_pham (Ma_San_pham, Ma_bien_the, Mau_sac, Kich_co, So_luong_ton_kho)
SELECT p.Ma_San_pham,
       CONCAT('BT', LPAD(2 * CAST(SUBSTRING(p.Ma_San_pham, 3) AS UNSIGNED) - 1, 7, '0')),
       'Đen',
       CASE
           WHEN p.ID_Cua_hang = 'SH0000002' THEN '40'
           WHEN p.ID_Cua_hang IN ('SH0000003', 'SH0000004') THEN 'F'
           ELSE 'M'
       END,
       CASE
           WHEN p.Trang_thai_san_pham = 'Hết hàng' THEN 0
           WHEN p.Trang_thai_san_pham IN ('Tạm ngưng bán', 'Đã ẩn', 'Bị khóa', 'Đang chờ duyệt') THEN 10
           ELSE 30
       END
FROM San_pham p
WHERE p.Ma_San_pham IN ('SP0000007','SP0000008','SP0000009','SP0000010','SP0000011','SP0000012','SP0000013','SP0000014','SP0000015','SP0000016','SP0000017','SP0000018','SP0000019','SP0000020','SP0000025','SP0000027','SP0000031','SP0000034','SP0000035','SP0000040','SP0000047','SP0000048','SP0000050','SP0000053','SP0000058','SP0000062','SP0000063','SP0000065','SP0000070')
UNION ALL
SELECT p.Ma_San_pham,
       CONCAT('BT', LPAD(2 * CAST(SUBSTRING(p.Ma_San_pham, 3) AS UNSIGNED), 7, '0')),
       CASE
           WHEN p.ID_Cua_hang = 'SH0000004' THEN 'Xám'
           WHEN p.ID_Cua_hang = 'SH0000005' THEN 'Xanh'
           ELSE 'Trắng'
       END,
       CASE
           WHEN p.ID_Cua_hang = 'SH0000002' THEN '41'
           WHEN p.ID_Cua_hang IN ('SH0000003', 'SH0000004') THEN 'F'
           ELSE 'L'
       END,
       CASE
           WHEN p.Trang_thai_san_pham = 'Hết hàng' THEN 0
           WHEN p.Trang_thai_san_pham IN ('Tạm ngưng bán', 'Đã ẩn', 'Bị khóa', 'Đang chờ duyệt') THEN 5
           ELSE 20
       END
FROM San_pham p
WHERE p.Ma_San_pham IN ('SP0000007','SP0000008','SP0000009','SP0000010','SP0000011','SP0000012','SP0000013','SP0000014','SP0000015','SP0000016','SP0000017','SP0000018','SP0000019','SP0000020','SP0000025','SP0000027','SP0000031','SP0000034','SP0000035','SP0000040','SP0000047','SP0000048','SP0000050','SP0000053','SP0000058','SP0000062','SP0000063','SP0000065','SP0000070');

-- ------------------------------------------------------------
-- 13. Chua_san_pham (10 dòng gốc)
-- ------------------------------------------------------------
INSERT INTO Chua_san_pham (Ma_Don_hang, Ma_San_pham, Ma_bien_the, So_luong_mua, Don_gia_luc_mua) VALUES
('DH0000001', 'SP0000001', 'BT0000001', 2, 150000.00),
('DH0000001', 'SP0000002', 'BT0000003', 1, 450000.00),
('DH0000001', 'SP0000004', 'BT0000007', 1, 650000.00),
('DH0000002', 'SP0000003', 'BT0000005', 1, 890000.00),
('DH0000002', 'SP0000001', 'BT0000002', 1, 150000.00),
('DH0000003', 'SP0000004', 'BT0000007', 1, 650000.00),
('DH0000004', 'SP0000006', 'BT0000011', 1, 550000.00),
('DH0000005', 'SP0000005', 'BT0000009', 1, 350000.00),
('DH0000006', 'SP0000004', 'BT0000008', 1, 650000.00),
('DH0000006', 'SP0000002', 'BT0000004', 1, 450000.00);

-- Thêm sản phẩm mới vào các đơn gốc để mọi sản phẩm đều có trong đơn.
INSERT INTO Chua_san_pham (Ma_Don_hang, Ma_San_pham, Ma_bien_the, So_luong_mua, Don_gia_luc_mua) VALUES
('DH0000001', 'SP0000007', 'BT0000013', 1, 320000.00),
('DH0000001', 'SP0000008', 'BT0000015', 1, 280000.00),
('DH0000001', 'SP0000020', 'BT0000039', 1, 1250000.00),
('DH0000001', 'SP0000034', 'BT0000067', 1, 750000.00),
('DH0000001', 'SP0000047', 'BT0000093', 1, 1590000.00),
('DH0000001', 'SP0000062', 'BT0000123', 1, 650000.00),
('DH0000002', 'SP0000009', 'BT0000017', 1, 520000.00),
('DH0000002', 'SP0000010', 'BT0000019', 1, 380000.00),
('DH0000002', 'SP0000040', 'BT0000079', 1, 1290000.00),
('DH0000002', 'SP0000048', 'BT0000095', 1, 890000.00),
('DH0000002', 'SP0000063', 'BT0000125', 1, 480000.00),
('DH0000002', 'SP0000070', 'BT0000139', 1, 950000.00),
('DH0000003', 'SP0000011', 'BT0000021', 1, 120000.00),
('DH0000003', 'SP0000012', 'BT0000023', 1, 220000.00),
('DH0000003', 'SP0000025', 'BT0000049', 1, 180000.00),
('DH0000003', 'SP0000053', 'BT0000105', 1, 250000.00),
('DH0000004', 'SP0000013', 'BT0000025', 1, 420000.00),
('DH0000004', 'SP0000014', 'BT0000027', 1, 260000.00),
('DH0000004', 'SP0000031', 'BT0000061', 1, 350000.00),
('DH0000004', 'SP0000058', 'BT0000115', 1, 60000.00),
('DH0000005', 'SP0000015', 'BT0000029', 1, 180000.00),
('DH0000005', 'SP0000018', 'BT0000035', 1, 350000.00),
('DH0000005', 'SP0000019', 'BT0000037', 1, 280000.00),
('DH0000006', 'SP0000016', 'BT0000031', 1, 300000.00),
('DH0000006', 'SP0000017', 'BT0000033', 1, 450000.00),
('DH0000006', 'SP0000027', 'BT0000053', 1, 720000.00),
('DH0000006', 'SP0000035', 'BT0000069', 1, 290000.00),
('DH0000006', 'SP0000050', 'BT0000099', 1, 320000.00),
('DH0000006', 'SP0000065', 'BT0000129', 1, 890000.00);
-- ------------------------------------------------------------
-- 14. Gio_hang
-- ------------------------------------------------------------
INSERT INTO Gio_hang (ID_Khach_hang) VALUES
('KH0000001'), ('KH0000002'), ('KH0000003'), ('KH0000004'), ('KH0000005'), ('KH0000006');

-- ------------------------------------------------------------
-- 15. Co
-- ------------------------------------------------------------
INSERT INTO Co (ID_Khach_hang, Ma_San_pham, Ma_bien_the, So_luong_chon) VALUES
('KH0000001', 'SP0000003', 'BT0000005', 1),
('KH0000002', 'SP0000004', 'BT0000008', 2),
('KH0000003', 'SP0000001', 'BT0000001', 3),
('KH0000004', 'SP0000002', 'BT0000004', 1),
('KH0000005', 'SP0000003', 'BT0000006', 2),
('KH0000006', 'SP0000001', 'BT0000002', 1),
('KH0000006', 'SP0000004', 'BT0000007', 1);

-- ------------------------------------------------------------
-- 16. Voucher
-- ------------------------------------------------------------
INSERT INTO Voucher (Ma_Voucher, So_luong_phat_hanh, So_ngay_hieu_luc, Gia_tri_giam_toi_da, Phan_tram_giam, Thoi_gian_bat_dau, Thoi_gian_ket_thuc, Loai_voucher, Ten_voucher, Nguon_voucher, ID_Cua_hang, ID_Nha_dieu_hanh) VALUES
('VC0000001',  100, 30,  50000.00, 10.00, '2026-10-01 00:00:00', '2026-10-31 23:59:59', 'Giảm theo %', 'Giảm 10% tối đa 50K', 'Shop',     'SH0000001', NULL),
('VC0000002',   50, 15, 100000.00, 15.00, '2026-10-05 00:00:00', '2026-10-20 23:59:59', 'Giảm theo %', 'Giảm 15% tối đa 100K','Shop',     'SH0000002', NULL),
('VC0000003',   30,  7, 150000.00, 20.00, '2026-10-10 00:00:00', '2026-10-17 23:59:59', 'Giảm theo %', 'Giảm 20% tối đa 150K','Shop',     'SH0000003', NULL),
('VC0000004', 1000, 60,  30000.00,  5.00, '2026-10-01 00:00:00', '2026-11-30 23:59:59', 'Giảm theo %', 'Mã sàn giảm 5%',      'Operator', NULL,        'OP0000001'),
('VC0000005',  200, 14, 200000.00, 50.00, '2026-10-08 00:00:00', '2026-10-22 23:59:59', 'Giảm theo %', 'Siêu sale 50%',       'Operator', NULL,        'OP0000002'),
('VC0000006',  500, 45,  40000.00, 12.00, '2026-10-12 00:00:00', '2026-11-26 23:59:59', 'Giảm theo %', 'Mã freeship 12%',     'Operator', NULL,        'OP0000003');

-- ------------------------------------------------------------
-- 17. Luu (ngày lưu đã chỉnh để voucher áp dụng hợp lệ)
-- ------------------------------------------------------------
INSERT INTO Luu (Ma_Voucher, ID_Khach_hang, Ngay_luu_ma) VALUES
('VC0000001', 'KH0000001', '2026-10-01 08:00:00'),
('VC0000004', 'KH0000001', '2026-10-01 08:05:00'),
('VC0000002', 'KH0000002', '2026-10-05 09:00:00'),
('VC0000005', 'KH0000002', '2026-10-08 09:00:00'),
('VC0000003', 'KH0000003', '2026-10-10 07:00:00'),
('VC0000006', 'KH0000003', '2026-10-12 09:00:00'),
('VC0000004', 'KH0000004', '2026-10-13 08:30:00'),
('VC0000001', 'KH0000005', '2026-10-18 09:00:00'),
('VC0000005', 'KH0000003', '2026-10-08 09:05:00'),
('VC0000006', 'KH0000001', '2026-10-12 08:00:00');

-- ------------------------------------------------------------
-- 18. Ap_dung
-- ------------------------------------------------------------
INSERT INTO Ap_dung (Ma_Voucher, Ma_Don_hang, So_tien_duoc_giam) VALUES
('VC0000001', 'DH0000001',  40000.00),
('VC0000004', 'DH0000001',  20000.00),
('VC0000002', 'DH0000002', 100000.00),
('VC0000003', 'DH0000003', 150000.00),
('VC0000005', 'DH0000003', 200000.00),
('VC0000006', 'DH0000004',  40000.00),
('VC0000004', 'DH0000005',  15000.00),
('VC0000001', 'DH0000006',  30000.00);

-- ------------------------------------------------------------
-- 19. Danh_gia
-- ------------------------------------------------------------
INSERT INTO Danh_gia (ID_Khach_hang, Ma_Don_hang, Ma_San_pham, Ma_bien_the, So_sao, Noi_dung_danh_gia, Ngay_danh_gia) VALUES
('KH0000001', 'DH0000001', 'SP0000001', 'BT0000001', 5, 'Áo đẹp, vải mát, giao hàng nhanh',        '2026-10-04 10:00:00'),
('KH0000001', 'DH0000001', 'SP0000002', 'BT0000003', 4, 'Quần vừa người, hơi dài một chút',        '2026-10-04 10:05:00'),
('KH0000002', 'DH0000002', 'SP0000003', 'BT0000005', 5, 'Giày xinh, đúng size, đóng gói cẩn thận', '2026-10-08 19:00:00'),
('KH0000002', 'DH0000002', 'SP0000001', 'BT0000002', 4, 'Áo ổn trong tầm giá',                     '2026-10-08 19:10:00'),
('KH0000005', 'DH0000006', 'SP0000004', 'BT0000008', 5, 'Tai nghe tốt, pin lâu, chống ồn ổn',      '2026-10-20 21:00:00'),
('KH0000005', 'DH0000006', 'SP0000002', 'BT0000004', 3, 'Quần hơi chật so với bảng size',          '2026-10-20 21:05:00');

-- ------------------------------------------------------------
-- 20. Danh_gia_Hinh_anh_minh_hoa
-- ------------------------------------------------------------
INSERT INTO Danh_gia_Hinh_anh_minh_hoa (ID_Khach_hang, Ma_San_pham, Hinh_anh_minh_hoa) VALUES
('KH0000001', 'SP0000001', 'https://cdn.shopee.vn/dg/aothun-1.jpg'),
('KH0000001', 'SP0000001', 'https://cdn.shopee.vn/dg/aothun-2.jpg'),
('KH0000001', 'SP0000002', 'https://cdn.shopee.vn/dg/jeans-1.jpg'),
('KH0000002', 'SP0000003', 'https://cdn.shopee.vn/dg/giay-1.jpg'),
('KH0000002', 'SP0000003', 'https://cdn.shopee.vn/dg/giay-2.jpg'),
('KH0000002', 'SP0000001', 'https://cdn.shopee.vn/dg/aothun-3.jpg'),
('KH0000005', 'SP0000004', 'https://cdn.shopee.vn/dg/tainghe-1.jpg'),
('KH0000005', 'SP0000002', 'https://cdn.shopee.vn/dg/jeans-2.jpg');

-- ------------------------------------------------------------
-- 21. Tính lại tổng tiền
-- ------------------------------------------------------------
UPDATE Don_hang d
SET Tong_tien_hang = (SELECT COALESCE(SUM(c.So_luong_mua * c.Don_gia_luc_mua), 0)
                      FROM Chua_san_pham c
                      WHERE c.Ma_Don_hang = d.Ma_Don_hang),
    Tong_thanh_toan = (SELECT COALESCE(SUM(c.So_luong_mua * c.Don_gia_luc_mua), 0)
                       FROM Chua_san_pham c
                       WHERE c.Ma_Don_hang = d.Ma_Don_hang)
                    + d.Phi_van_chuyen
                    - (SELECT COALESCE(SUM(a.So_tien_duoc_giam), 0)
                       FROM Ap_dung a
                       WHERE a.Ma_Don_hang = d.Ma_Don_hang);

COMMIT;
