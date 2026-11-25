-- ============================================================
-- test_query.sql - Bộ test cho query.sql (BTL2 - Shopee)
-- Chạy:
--   mysql -u root -p --default-character-set=utf8mb4 shop
--   source test_query.sql
-- Không cần --force: các test lỗi dùng sp_TestLoi để bắt lỗi.
-- Yêu cầu: đã nạp schema_full.sql -> data_mau.sql -> query.sql.
-- Nên nạp lại 3 file trên trước khi test để có dữ liệu gốc.
-- ============================================================
USE shop;
SET NAMES utf8mb4;

-- ============================================================
-- 0. SETUP
-- ============================================================
-- 0.1. Dọn dữ liệu test còn sót từ lần chạy trước
DELETE FROM Ap_dung            WHERE Ma_Don_hang IN ('DH0000007','DH0000008','DH0000009','DH0000010');
DELETE FROM Danh_gia           WHERE Ma_Don_hang IN ('DH0000007','DH0000008','DH0000009','DH0000010');
DELETE FROM Chua_san_pham      WHERE Ma_Don_hang IN ('DH0000007','DH0000008','DH0000009','DH0000010');
DELETE FROM Giao_dich_thanh_toan WHERE Ma_Don_hang IN ('DH0000007','DH0000008','DH0000009','DH0000010');
DELETE FROM Don_hang           WHERE Ma_Don_hang IN ('DH0000007','DH0000008','DH0000009','DH0000010');

DELETE FROM Co                 WHERE Ma_San_pham IN ('SP0000007','SP0000008','SP0000009');
DELETE FROM Danh_gia           WHERE Ma_San_pham IN ('SP0000007','SP0000008','SP0000009');
DELETE FROM Chua_san_pham      WHERE Ma_San_pham IN ('SP0000007','SP0000008','SP0000009');
DELETE FROM Bien_the_san_pham  WHERE Ma_San_pham IN ('SP0000007','SP0000008','SP0000009');
DELETE FROM San_pham           WHERE Ma_San_pham IN ('SP0000007','SP0000008','SP0000009');

-- 0.2. Tính lại tổng tiền cho 6 đơn mẫu.
-- Lý do: data_mau.sql nạp Chua_san_pham/Ap_dung TRƯỚC khi trigger được tạo,
-- nên Tong_tien_hang/Tong_thanh_toan ban đầu đang là 0.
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

SELECT 'SETUP: tổng tiền 6 đơn mẫu sau khi tính lại' AS Test;
SELECT Ma_Don_hang, Trang_thai_don, Tong_tien_hang, Tong_thanh_toan
FROM Don_hang WHERE Ma_Don_hang BETWEEN 'DH0000001' AND 'DH0000006'
ORDER BY Ma_Don_hang;

SELECT IF(COUNT(*) = 6, 'PASS', 'FAIL') AS TC00_Tong_tien_goc
FROM (
    SELECT 'DH0000001' AS Ma, 1400000 AS T, 1370000 AS TT UNION ALL
    SELECT 'DH0000002', 1040000, 965000 UNION ALL
    SELECT 'DH0000003', 650000, 320000 UNION ALL
    SELECT 'DH0000004', 550000, 510000 UNION ALL
    SELECT 'DH0000005', 350000, 350000 UNION ALL
    SELECT 'DH0000006', 1100000, 1100000
) e
JOIN Don_hang d ON d.Ma_Don_hang = e.Ma
WHERE d.Tong_tien_hang = e.T AND d.Tong_thanh_toan = e.TT;

-- ============================================================
-- 0.3. Helper bắt lỗi cho các test "phải báo lỗi"
-- ============================================================
DROP PROCEDURE IF EXISTS sp_TestLoi;
DELIMITER //
CREATE PROCEDURE sp_TestLoi(IN p_Ten VARCHAR(255), IN p_SQL TEXT)
BEGIN
    DECLARE v_msg TEXT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        GET DIAGNOSTICS CONDITION 1 v_msg = MESSAGE_TEXT;
        BEGIN
            DECLARE CONTINUE HANDLER FOR SQLEXCEPTION BEGIN END;
            DEALLOCATE PREPARE stmt_test;
        END;
        SELECT p_Ten AS Test, 'PASS - báo lỗi đúng' AS Ket_qua, v_msg AS Thong_bao;
    END;
    SET @sql_test = p_SQL;
    PREPARE stmt_test FROM @sql_test;
    EXECUTE stmt_test;
    DEALLOCATE PREPARE stmt_test;
    SELECT p_Ten AS Test, 'FAIL - không báo lỗi' AS Ket_qua, NULL AS Thong_bao;
END//
DELIMITER ;

-- ============================================================
-- 1. THỦ TỤC
-- ============================================================

-- ------------------------------------------------------------
-- 1.1. sp_ThemSanPham
-- ------------------------------------------------------------
SELECT '--- 1.1 sp_ThemSanPham ---' AS Section;

-- TC01: thêm sản phẩm + biến thể hợp lệ
CALL sp_ThemSanPham('SP0000007','Áo thun test','Mô tả test',199000,'Đang bán',
                    'DM0000003','SH0000001','BT0000013','Đỏ','L',10);
SELECT IF((SELECT COUNT(*) FROM San_pham WHERE Ma_San_pham='SP0000007') = 1
          AND (SELECT COUNT(*) FROM Bien_the_san_pham
               WHERE Ma_San_pham='SP0000007' AND Ma_bien_the='BT0000013') = 1,
          'PASS','FAIL') AS TC01_Them_hop_le;
SELECT Ma_San_pham, Ten_san_pham, Gia_ban_hien_tai, Trang_thai_san_pham
FROM San_pham WHERE Ma_San_pham='SP0000007';

-- TC02: không truyền biến thể -> tự tạo B_DEFAULT
CALL sp_ThemSanPham('SP0000008','Sản phẩm mặc định','Mô tả mặc định',100000,'Đang bán',
                    'DM0000003','SH0000001',NULL,NULL,NULL,0);
SELECT IF((SELECT COUNT(*) FROM Bien_the_san_pham
           WHERE Ma_San_pham='SP0000008' AND Ma_bien_the='B_DEFAULT'
             AND Mau_sac='Mac dinh' AND Kich_co='Mac dinh') = 1,
          'PASS','FAIL') AS TC02_Bien_the_mac_dinh;

-- TC03: trùng mã sản phẩm
CALL sp_TestLoi('TC03 trùng mã sản phẩm',
  'CALL sp_ThemSanPham(''SP0000007'',''Áo thun test'',''Mô tả'',199000,''Đang bán'',''DM0000003'',''SH0000001'',''BT0000013'',''Đỏ'',''L'',10)');

-- TC04: trạng thái không hợp lệ
CALL sp_TestLoi('TC04 trạng thái sai',
  'CALL sp_ThemSanPham(''SP0000009'',''Tên'',''Mô tả'',100000,''Sai trạng thái'',''DM0000003'',''SH0000001'',''BT0000014'',''Đỏ'',''L'',10)');

-- TC05: danh mục không tồn tại
CALL sp_TestLoi('TC05 danh mục không tồn tại',
  'CALL sp_ThemSanPham(''SP0000009'',''Tên'',''Mô tả'',100000,''Đang bán'',''DM9999999'',''SH0000001'',''BT0000014'',''Đỏ'',''L'',10)');

-- TC06: cửa hàng không tồn tại
CALL sp_TestLoi('TC06 cửa hàng không tồn tại',
  'CALL sp_ThemSanPham(''SP0000009'',''Tên'',''Mô tả'',100000,''Đang bán'',''DM0000003'',''SH9999999'',''BT0000014'',''Đỏ'',''L'',10)');

-- TC07: giá <= 0
CALL sp_TestLoi('TC07 giá bán 0',
  'CALL sp_ThemSanPham(''SP0000009'',''Tên'',''Mô tả'',0,''Đang bán'',''DM0000003'',''SH0000001'',''BT0000014'',''Đỏ'',''L'',10)');

-- TC08: tồn kho âm
CALL sp_TestLoi('TC08 tồn kho âm',
  'CALL sp_ThemSanPham(''SP0000009'',''Tên'',''Mô tả'',100000,''Đang bán'',''DM0000003'',''SH0000001'',''BT0000014'',''Đỏ'',''L'',-1)');

-- TC09: có mã biến thể nhưng thiếu màu
CALL sp_TestLoi('TC09 thiếu màu sắc',
  'CALL sp_ThemSanPham(''SP0000009'',''Tên'',''Mô tả'',100000,''Đang bán'',''DM0000003'',''SH0000001'',''BT0000014'',NULL,''L'',10)');

-- TC10: tên rỗng
CALL sp_TestLoi('TC10 tên rỗng',
  'CALL sp_ThemSanPham(''SP0000009'','''',''Mô tả'',100000,''Đang bán'',''DM0000003'',''SH0000001'',''BT0000014'',''Đỏ'',''L'',10)');

-- TC11: sau các lỗi, SP0000009 vẫn chưa được tạo (rollback)
SELECT IF((SELECT COUNT(*) FROM San_pham WHERE Ma_San_pham='SP0000009') = 0,
          'PASS','FAIL') AS TC11_Khong_tao_SP_khi_loi;

-- ------------------------------------------------------------
-- 1.2. sp_SuaSanPham
-- ------------------------------------------------------------
SELECT '--- 1.2 sp_SuaSanPham ---' AS Section;

-- TC12: sửa hợp lệ
CALL sp_SuaSanPham('SP0000007','Áo thun test (đã sửa)','Mô tả mới',179000,'Tạm ngưng bán','DM0000003');
SELECT IF((SELECT Ten_san_pham FROM San_pham WHERE Ma_San_pham='SP0000007') = 'Áo thun test (đã sửa)'
          AND (SELECT Gia_ban_hien_tai FROM San_pham WHERE Ma_San_pham='SP0000007') = 179000
          AND (SELECT Trang_thai_san_pham FROM San_pham WHERE Ma_San_pham='SP0000007') = 'Tạm ngưng bán',
          'PASS','FAIL') AS TC12_Sua_hop_le;

-- TC13: không tìm thấy sản phẩm
CALL sp_TestLoi('TC13 không tìm thấy sản phẩm',
  'CALL sp_SuaSanPham(''SP9999999'',''Tên'',''Mô tả'',100000,''Đang bán'',''DM0000003'')');

-- TC14: trạng thái sai
CALL sp_TestLoi('TC14 trạng thái sai',
  'CALL sp_SuaSanPham(''SP0000007'',''Tên'',''Mô tả'',100000,''Sai trạng thái'',''DM0000003'')');

-- TC15: danh mục không tồn tại
CALL sp_TestLoi('TC15 danh mục không tồn tại',
  'CALL sp_SuaSanPham(''SP0000007'',''Tên'',''Mô tả'',100000,''Đang bán'',''DM9999999'')');

-- TC16: giá <= 0
CALL sp_TestLoi('TC16 giá 0',
  'CALL sp_SuaSanPham(''SP0000007'',''Tên'',''Mô tả'',0,''Đang bán'',''DM0000003'')');

-- TC17: tên rỗng
CALL sp_TestLoi('TC17 tên rỗng',
  'CALL sp_SuaSanPham(''SP0000007'','''',''Mô tả'',100000,''Đang bán'',''DM0000003'')');

-- ------------------------------------------------------------
-- 1.3. sp_XoaSanPham
-- ------------------------------------------------------------
SELECT '--- 1.3 sp_XoaSanPham ---' AS Section;

-- TC18: sản phẩm đã có trong đơn hàng -> không được xóa
CALL sp_TestLoi('TC18 sản phẩm đã có trong đơn',
  'CALL sp_XoaSanPham(''SP0000001'')');

-- TC19: sản phẩm không tồn tại
CALL sp_TestLoi('TC19 sản phẩm không tồn tại',
  'CALL sp_XoaSanPham(''SP9999999'')');

-- TC20: xóa sản phẩm đang nằm trong giỏ -> xóa luôn dòng Co
CALL sp_ThemSanPham('SP0000009','Sản phẩm xóa test','Mô tả',120000,'Đang bán',
                    'DM0000003','SH0000001','BT0000014','Xanh','M',5);
INSERT INTO Co (ID_Khach_hang, Ma_San_pham, Ma_bien_the, So_luong_chon)
VALUES ('KH0000006','SP0000009','BT0000014',2);
CALL sp_XoaSanPham('SP0000009');
SELECT IF((SELECT COUNT(*) FROM San_pham WHERE Ma_San_pham='SP0000009') = 0
          AND (SELECT COUNT(*) FROM Bien_the_san_pham WHERE Ma_San_pham='SP0000009') = 0
          AND (SELECT COUNT(*) FROM Co WHERE Ma_San_pham='SP0000009') = 0,
          'PASS','FAIL') AS TC20_Xoa_va_don_gio;

-- TC21: xóa sản phẩm không vướng đơn/đánh giá
CALL sp_XoaSanPham('SP0000007');
SELECT IF((SELECT COUNT(*) FROM San_pham WHERE Ma_San_pham='SP0000007') = 0
          AND (SELECT COUNT(*) FROM Bien_the_san_pham WHERE Ma_San_pham='SP0000007') = 0,
          'PASS','FAIL') AS TC21_Xoa_hop_le;

-- ------------------------------------------------------------
-- 1.4. sp_ThongKeTopSanPhamTheoShop
-- ------------------------------------------------------------
SELECT '--- 1.4 sp_ThongKeTopSanPhamTheoShop ---' AS Section;

-- TC22: tất cả shop, top 10
SELECT 'TC22: tất cả shop, top 10 - kỳ vọng 4 dòng' AS Test;
CALL sp_ThongKeTopSanPhamTheoShop(NULL,0,10);

-- TC23: SH1, top 1 - kỳ vọng SP0000002 (900000)
SELECT 'TC23: SH0000001, top 1 - kỳ vọng SP0000002/900000' AS Test;
CALL sp_ThongKeTopSanPhamTheoShop('SH0000001',0,1);

-- TC24: doanh thu tối thiểu 500000 - kỳ vọng 3 dòng
SELECT 'TC24: min doanh thu 500000 - kỳ vọng 3 dòng' AS Test;
CALL sp_ThongKeTopSanPhamTheoShop(NULL,500000,10);

-- TC25: shop chưa có đơn hoàn thành - kỳ vọng 0 dòng
SELECT 'TC25: SH0000005 - kỳ vọng 0 dòng' AS Test;
CALL sp_ThongKeTopSanPhamTheoShop('SH0000005',0,10);

-- TC26: tham số NULL -> mặc định min=0, top=10
SELECT 'TC26: tham số NULL - kỳ vọng 4 dòng' AS Test;
CALL sp_ThongKeTopSanPhamTheoShop(NULL,NULL,NULL);

-- ------------------------------------------------------------
-- 1.5. sp_LayChiTietDonHangTheoKhachHang
-- ------------------------------------------------------------
SELECT '--- 1.5 sp_LayChiTietDonHangTheoKhachHang ---' AS Section;

-- TC27: KH0000001 có 2 đơn, tổng 4 dòng
SELECT 'TC27: KH0000001 - kỳ vọng 4 dòng (DH0000004 + 3 dòng DH0000001)' AS Test;
CALL sp_LayChiTietDonHangTheoKhachHang('KH0000001');

-- TC28: khách chưa có đơn - kỳ vọng 0 dòng
SELECT 'TC28: KH0000006 - kỳ vọng 0 dòng' AS Test;
CALL sp_LayChiTietDonHangTheoKhachHang('KH0000006');

-- TC29: biến thể B_DEFAULT -> Mau_sac/Kich_co phải là NULL
INSERT INTO Don_hang (Ma_Don_hang,Ngay_dat_don,Phi_van_chuyen,Ma_Shipper,Trang_thai_don,ID_Khach_hang)
VALUES ('DH0000010','2026-10-25 09:00:00',0,'TX0000002','Chờ xác nhận','KH0000006');
INSERT INTO Chua_san_pham (Ma_Don_hang,Ma_San_pham,Ma_bien_the,So_luong_mua,Don_gia_luc_mua)
VALUES ('DH0000010','SP0000008','B_DEFAULT',1,100000);
SELECT 'TC29: B_DEFAULT - kỳ vọng Mau_sac=NULL, Kich_co=NULL' AS Test;
CALL sp_LayChiTietDonHangTheoKhachHang('KH0000006');
DELETE FROM Chua_san_pham WHERE Ma_Don_hang='DH0000010';
DELETE FROM Don_hang WHERE Ma_Don_hang='DH0000010';

-- TC30: khách không tồn tại - kỳ vọng 0 dòng
SELECT 'TC30: KH9999999 - kỳ vọng 0 dòng' AS Test;
CALL sp_LayChiTietDonHangTheoKhachHang('KH9999999');

-- ============================================================
-- 2. HÀM
-- ============================================================

-- ------------------------------------------------------------
-- 2.1. FN_DemVoucherKhaDung
-- ------------------------------------------------------------
SELECT '--- 2.1 FN_DemVoucherKhaDung ---' AS Section;

-- TC31: DH0000004 (KH1) - còn VC0000004 dùng được, VC0000001 sai shop
SELECT IF(FN_DemVoucherKhaDung('DH0000004') = 1, 'PASS','FAIL') AS TC31_DH4;

-- TC32: đơn mới DH0000007 của KH1 ngày 20/10, có SP của SH1
INSERT INTO Don_hang (Ma_Don_hang,Ngay_dat_don,Phi_van_chuyen,Ma_Shipper,Trang_thai_don,ID_Khach_hang)
VALUES ('DH0000007','2026-10-20 12:00:00',10000,'TX0000001','Chờ xác nhận','KH0000001');
INSERT INTO Chua_san_pham (Ma_Don_hang,Ma_San_pham,Ma_bien_the,So_luong_mua,Don_gia_luc_mua)
VALUES ('DH0000007','SP0000001','BT0000001',2,150000);
SELECT IF(FN_DemVoucherKhaDung('DH0000007') = 2, 'PASS','FAIL') AS TC32_DH7_2_voucher;

-- TC33: đã dùng 2 voucher -> hàm trả 0
INSERT INTO Ap_dung (Ma_Voucher,Ma_Don_hang,So_tien_duoc_giam)
VALUES ('VC0000001','DH0000007',30000),('VC0000004','DH0000007',15000);
SELECT IF(FN_DemVoucherKhaDung('DH0000007') = 0, 'PASS','FAIL') AS TC33_Da_dung_2_voucher;

-- TC34: KH2, đơn chỉ có SP của SH1 -> VC0000002 (shop SH2) bị loại, còn VC0000005
INSERT INTO Don_hang (Ma_Don_hang,Ngay_dat_don,Phi_van_chuyen,Ma_Shipper,Trang_thai_don,ID_Khach_hang)
VALUES ('DH0000008','2026-10-20 08:00:00',10000,'TX0000001','Chờ xác nhận','KH0000002');
INSERT INTO Chua_san_pham (Ma_Don_hang,Ma_San_pham,Ma_bien_the,So_luong_mua,Don_gia_luc_mua)
VALUES ('DH0000008','SP0000001','BT0000001',2,150000);
SELECT IF(FN_DemVoucherKhaDung('DH0000008') = 1, 'PASS','FAIL') AS TC34_Sai_shop;

-- TC35: đơn không có dòng hàng -> 0
INSERT INTO Don_hang (Ma_Don_hang,Ngay_dat_don,Phi_van_chuyen,Ma_Shipper,Trang_thai_don,ID_Khach_hang)
VALUES ('DH0000009','2026-10-20 12:00:00',10000,'TX0000001','Chờ xác nhận','KH0000001');
SELECT IF(FN_DemVoucherKhaDung('DH0000009') = 0, 'PASS','FAIL') AS TC35_Don_rong;

-- TC36: đơn không tồn tại
CALL sp_TestLoi('TC36 đơn không tồn tại',
  'SELECT FN_DemVoucherKhaDung(''DH9999999'')');

-- TC37: mã đơn rỗng
CALL sp_TestLoi('TC37 mã đơn rỗng',
  'SELECT FN_DemVoucherKhaDung('''')');

-- Dọn đơn test của phần hàm
DELETE FROM Ap_dung       WHERE Ma_Don_hang IN ('DH0000007','DH0000008','DH0000009');
DELETE FROM Chua_san_pham WHERE Ma_Don_hang IN ('DH0000007','DH0000008','DH0000009');
DELETE FROM Don_hang      WHERE Ma_Don_hang IN ('DH0000007','DH0000008','DH0000009');

-- ------------------------------------------------------------
-- 2.2. FN_TinhDoanhThuCuaShop
-- ------------------------------------------------------------
SELECT '--- 2.2 FN_TinhDoanhThuCuaShop ---' AS Section;

-- TC38: SH1, tháng 10
SELECT IF(FN_TinhDoanhThuCuaShop('SH0000001','2026-10-01','2026-10-31') = 1350000,
          'PASS','FAIL') AS TC38_SH1_thang10;

-- TC39: SH3, tháng 10
SELECT IF(FN_TinhDoanhThuCuaShop('SH0000003','2026-10-01','2026-10-31') = 1300000,
          'PASS','FAIL') AS TC39_SH3_thang10;

-- TC40: SH5 không có đơn hoàn thành
SELECT IF(FN_TinhDoanhThuCuaShop('SH0000005','2026-10-01','2026-10-31') = 0,
          'PASS','FAIL') AS TC40_SH5_khong_co_don;

-- TC41: biên đúng ngày 18/10 của SH1 -> DH0000006 có SP2 450000
SELECT IF(FN_TinhDoanhThuCuaShop('SH0000001','2026-10-18','2026-10-18') = 450000,
          'PASS','FAIL') AS TC41_Bien_ngay;

-- TC42: khoảng không có đơn hoàn thành
SELECT IF(FN_TinhDoanhThuCuaShop('SH0000001','2026-10-10','2026-10-12') = 0,
          'PASS','FAIL') AS TC42_Khoang_trong;

-- TC43: từ ngày > đến ngày
CALL sp_TestLoi('TC43 from > to',
  'SELECT FN_TinhDoanhThuCuaShop(''SH0000001'',''2026-10-20'',''2026-10-10'')');

-- TC44: thiếu ngày
CALL sp_TestLoi('TC44 thiếu ngày',
  'SELECT FN_TinhDoanhThuCuaShop(''SH0000001'',NULL,''2026-10-10'')');

-- TC45: shop không tồn tại
CALL sp_TestLoi('TC45 shop không tồn tại',
  'SELECT FN_TinhDoanhThuCuaShop(''SH9999999'',''2026-10-01'',''2026-10-31'')');

-- TC46: mã shop rỗng
CALL sp_TestLoi('TC46 mã shop rỗng',
  'SELECT FN_TinhDoanhThuCuaShop('''',''2026-10-01'',''2026-10-31'')');

-- ============================================================
-- 3. TRIGGER
-- ============================================================

-- ------------------------------------------------------------
-- 3.1. trg_DonHang_KhongChoGiaoKhiThanhToanLoi
-- ------------------------------------------------------------
SELECT '--- 3.1 Trigger trạng thái đơn / thanh toán ---' AS Section;

-- TC47: DH0000004 có giao dịch Thất bại -> chặn
CALL sp_TestLoi('TC47 chặn Đang giao hàng (Thất bại)',
  'UPDATE Don_hang SET Trang_thai_don=''Đang giao hàng'' WHERE Ma_Don_hang=''DH0000004''');

-- TC48: DH0000005 có giao dịch Đã hủy -> chặn
CALL sp_TestLoi('TC48 chặn Đang giao hàng (Đã hủy)',
  'UPDATE Don_hang SET Trang_thai_don=''Đang giao hàng'' WHERE Ma_Don_hang=''DH0000005''');

-- TC49: DH0000001 thanh toán Thành công -> cho phép
UPDATE Don_hang SET Trang_thai_don='Đang giao hàng' WHERE Ma_Don_hang='DH0000001';
SELECT IF((SELECT Trang_thai_don FROM Don_hang WHERE Ma_Don_hang='DH0000001')='Đang giao hàng',
          'PASS','FAIL') AS TC49_Cho_phep_thanh_toan_thanh_cong;
UPDATE Don_hang SET Trang_thai_don='Đã hoàn thành' WHERE Ma_Don_hang='DH0000001';

-- TC50: DH0000003 đã ở Đang giao hàng -> sửa phí ship vẫn được
UPDATE Don_hang SET Phi_van_chuyen=21000 WHERE Ma_Don_hang='DH0000003';
SELECT IF((SELECT Trang_thai_don FROM Don_hang WHERE Ma_Don_hang='DH0000003')='Đang giao hàng'
          AND (SELECT Phi_van_chuyen FROM Don_hang WHERE Ma_Don_hang='DH0000003')=21000,
          'PASS','FAIL') AS TC50_Da_dang_giao_van_sua_duoc;
UPDATE Don_hang SET Phi_van_chuyen=20000 WHERE Ma_Don_hang='DH0000003';

-- TC51: đơn chưa có giao dịch -> cho phép
INSERT INTO Don_hang (Ma_Don_hang,Ngay_dat_don,Phi_van_chuyen,Ma_Shipper,Trang_thai_don,ID_Khach_hang)
VALUES ('DH0000007','2026-10-25 10:00:00',10000,'TX0000001','Chờ xác nhận','KH0000006');
UPDATE Don_hang SET Trang_thai_don='Đang giao hàng' WHERE Ma_Don_hang='DH0000007';
SELECT IF((SELECT Trang_thai_don FROM Don_hang WHERE Ma_Don_hang='DH0000007')='Đang giao hàng',
          'PASS','FAIL') AS TC51_Khong_co_giao_dich;
DELETE FROM Don_hang WHERE Ma_Don_hang='DH0000007';

-- ------------------------------------------------------------
-- 3.2. Trigger tổng tiền trên Chua_san_pham
-- ------------------------------------------------------------
SELECT '--- 3.2 Trigger tổng tiền Chua_san_pham ---' AS Section;

-- TC52: thêm dòng hàng -> cập nhật tổng; xóa -> trả lại
INSERT INTO Chua_san_pham (Ma_Don_hang,Ma_San_pham,Ma_bien_the,So_luong_mua,Don_gia_luc_mua)
VALUES ('DH0000002','SP0000002','BT0000003',1,450000);
SELECT IF(Tong_tien_hang=1490000 AND Tong_thanh_toan=1415000,
          'PASS','FAIL') AS TC52_Them_dong_hang
FROM Don_hang WHERE Ma_Don_hang='DH0000002';
DELETE FROM Chua_san_pham WHERE Ma_Don_hang='DH0000002' AND Ma_San_pham='SP0000002' AND Ma_bien_the='BT0000003';
SELECT IF(Tong_tien_hang=1040000 AND Tong_thanh_toan=965000,
          'PASS','FAIL') AS TC52_Xoa_dong_hang_tra_lai
FROM Don_hang WHERE Ma_Don_hang='DH0000002';

-- TC53: sửa số lượng -> cập nhật tổng
UPDATE Chua_san_pham SET So_luong_mua=3
WHERE Ma_Don_hang='DH0000001' AND Ma_San_pham='SP0000001' AND Ma_bien_the='BT0000001';
SELECT IF(Tong_tien_hang=1550000 AND Tong_thanh_toan=1520000,
          'PASS','FAIL') AS TC53_Sua_so_luong
FROM Don_hang WHERE Ma_Don_hang='DH0000001';
UPDATE Chua_san_pham SET So_luong_mua=2
WHERE Ma_Don_hang='DH0000001' AND Ma_San_pham='SP0000001' AND Ma_bien_the='BT0000001';

-- TC54: chuyển dòng hàng sang đơn khác -> tính lại cả 2 đơn
UPDATE Chua_san_pham SET Ma_Don_hang='DH0000004'
WHERE Ma_Don_hang='DH0000001' AND Ma_San_pham='SP0000004' AND Ma_bien_the='BT0000007';
SELECT IF((SELECT Tong_tien_hang FROM Don_hang WHERE Ma_Don_hang='DH0000001')=750000
          AND (SELECT Tong_thanh_toan FROM Don_hang WHERE Ma_Don_hang='DH0000001')=720000
          AND (SELECT Tong_tien_hang FROM Don_hang WHERE Ma_Don_hang='DH0000004')=1200000
          AND (SELECT Tong_thanh_toan FROM Don_hang WHERE Ma_Don_hang='DH0000004')=1160000,
          'PASS','FAIL') AS TC54_Chuyen_dong_hang;
UPDATE Chua_san_pham SET Ma_Don_hang='DH0000001'
WHERE Ma_Don_hang='DH0000004' AND Ma_San_pham='SP0000004' AND Ma_bien_the='BT0000007';

-- ------------------------------------------------------------
-- 3.3. Trigger tổng tiền trên Ap_dung
-- ------------------------------------------------------------
SELECT '--- 3.3 Trigger tổng tiền Ap_dung ---' AS Section;

-- TC55: thêm voucher -> giảm tổng; xóa -> trả lại
INSERT INTO Ap_dung (Ma_Voucher,Ma_Don_hang,So_tien_duoc_giam)
VALUES ('VC0000004','DH0000002',20000);
SELECT IF(Tong_thanh_toan=945000, 'PASS','FAIL') AS TC55_Them_voucher
FROM Don_hang WHERE Ma_Don_hang='DH0000002';
DELETE FROM Ap_dung WHERE Ma_Voucher='VC0000004' AND Ma_Don_hang='DH0000002';
SELECT IF(Tong_thanh_toan=965000, 'PASS','FAIL') AS TC55_Xoa_voucher_tra_lai
FROM Don_hang WHERE Ma_Don_hang='DH0000002';

-- TC56: sửa số tiền giảm + chuyển voucher sang đơn khác -> tính lại 2 đơn
INSERT INTO Ap_dung (Ma_Voucher,Ma_Don_hang,So_tien_duoc_giam)
VALUES ('VC0000004','DH0000002',20000);
UPDATE Ap_dung SET So_tien_duoc_giam=30000
WHERE Ma_Voucher='VC0000004' AND Ma_Don_hang='DH0000002';
SELECT IF(Tong_thanh_toan=935000, 'PASS','FAIL') AS TC56_Sua_so_tien_giam
FROM Don_hang WHERE Ma_Don_hang='DH0000002';
UPDATE Ap_dung SET Ma_Don_hang='DH0000004'
WHERE Ma_Voucher='VC0000004' AND Ma_Don_hang='DH0000002';
SELECT IF((SELECT Tong_thanh_toan FROM Don_hang WHERE Ma_Don_hang='DH0000002')=965000
          AND (SELECT Tong_thanh_toan FROM Don_hang WHERE Ma_Don_hang='DH0000004')=480000,
          'PASS','FAIL') AS TC56_Chuyen_voucher;
UPDATE Ap_dung SET Ma_Don_hang='DH0000002'
WHERE Ma_Voucher='VC0000004' AND Ma_Don_hang='DH0000004';
DELETE FROM Ap_dung WHERE Ma_Voucher='VC0000004' AND Ma_Don_hang='DH0000002';

-- ------------------------------------------------------------
-- 3.4. Phát hiện thiếu sót: đổi phí vận chuyển không cập nhật tổng
-- ------------------------------------------------------------
SELECT '--- 3.4 Kiểm tra phí vận chuyển ---' AS Section;
UPDATE Don_hang SET Phi_van_chuyen=21000 WHERE Ma_Don_hang='DH0000003';
SELECT Tong_tien_hang, Phi_van_chuyen, Tong_thanh_toan,
       IF(Tong_thanh_toan=330000,'PASS',CONCAT('GAP - tổng đang ',Tong_thanh_toan,', đúng phải 330000 (thiếu trigger)')) AS TC57_Phi_ship_cap_nhat_tong
FROM Don_hang WHERE Ma_Don_hang='DH0000003';
UPDATE Don_hang SET Phi_van_chuyen=20000 WHERE Ma_Don_hang='DH0000003';

-- ============================================================
-- 4. CLEANUP
-- ============================================================
DELETE FROM Ap_dung            WHERE Ma_Don_hang IN ('DH0000007','DH0000008','DH0000009','DH0000010');
DELETE FROM Chua_san_pham      WHERE Ma_Don_hang IN ('DH0000007','DH0000008','DH0000009','DH0000010');
DELETE FROM Giao_dich_thanh_toan WHERE Ma_Don_hang IN ('DH0000007','DH0000008','DH0000009','DH0000010');
DELETE FROM Don_hang           WHERE Ma_Don_hang IN ('DH0000007','DH0000008','DH0000009','DH0000010');

DELETE FROM Co                 WHERE Ma_San_pham IN ('SP0000007','SP0000008','SP0000009');
DELETE FROM Chua_san_pham      WHERE Ma_San_pham IN ('SP0000007','SP0000008','SP0000009');
DELETE FROM Bien_the_san_pham  WHERE Ma_San_pham IN ('SP0000007','SP0000008','SP0000009');
DELETE FROM San_pham           WHERE Ma_San_pham IN ('SP0000007','SP0000008','SP0000009');

DROP PROCEDURE IF EXISTS sp_TestLoi;

-- Tính lại tổng lần cuối cho chắc
UPDATE Don_hang d
SET Tong_tien_hang = (SELECT COALESCE(SUM(c.So_luong_mua * c.Don_gia_luc_mua), 0)
                      FROM Chua_san_pham c WHERE c.Ma_Don_hang = d.Ma_Don_hang),
    Tong_thanh_toan = (SELECT COALESCE(SUM(c.So_luong_mua * c.Don_gia_luc_mua), 0)
                       FROM Chua_san_pham c WHERE c.Ma_Don_hang = d.Ma_Don_hang)
                    + d.Phi_van_chuyen
                    - (SELECT COALESCE(SUM(a.So_tien_duoc_giam), 0)
                       FROM Ap_dung a WHERE a.Ma_Don_hang = d.Ma_Don_hang);

SELECT 'CLEANUP: đã dọn dữ liệu test' AS Test;
SELECT COUNT(*) AS So_don_goc FROM Don_hang WHERE Ma_Don_hang BETWEEN 'DH0000001' AND 'DH0000006';
SELECT COUNT(*) AS So_SP_test_con_lai FROM San_pham WHERE Ma_San_pham IN ('SP0000007','SP0000008','SP0000009');
