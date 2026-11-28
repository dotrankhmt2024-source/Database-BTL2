USE shop;
-- 2.1.
DELIMITER //

-- Thêm sản phẩm
DROP PROCEDURE IF EXISTS sp_ThemSanPham //
CREATE PROCEDURE sp_ThemSanPham (
    IN p_Ma_San_pham CHAR(9),
    IN p_Ten_san_pham VARCHAR(255),
    IN p_Mo_ta_san_pham TEXT,
    IN p_Gia_ban_hien_tai DECIMAL(10, 2),
    IN p_Trang_thai_san_pham VARCHAR(50),
    IN p_Ma_Danh_muc CHAR(9),
    IN p_ID_Cua_hang CHAR(9),
    
    IN p_Ma_bien_the CHAR(9),
    IN p_Mau_sac VARCHAR(50),
    IN p_Kich_co VARCHAR(50),
    IN p_So_luong_ton_kho INT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
        BEGIN
            ROLLBACK;
            RESIGNAL;
        END;
    START TRANSACTION;
    IF p_Ma_San_pham IS NULL OR CHAR_LENGTH(TRIM(p_Ma_San_pham)) = 0 THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã sản phẩm không được để trống.';
        END IF;

    IF p_Ten_san_pham IS NULL OR CHAR_LENGTH(TRIM(p_Ten_san_pham)) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Tên sản phẩm không được để trống.';
    END IF;

    IF p_Mo_ta_san_pham IS NULL OR CHAR_LENGTH(TRIM(p_Mo_ta_san_pham)) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mô tả sản phẩm không được để trống.';
    END IF;

    IF p_Ma_Danh_muc IS NULL OR CHAR_LENGTH(TRIM(p_Ma_Danh_muc)) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã danh mục không được để trống.';
    END IF;

    IF p_ID_Cua_hang IS NULL OR CHAR_LENGTH(TRIM(p_ID_Cua_hang)) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: ID cửa hàng không được để trống.';
    END IF;

    -- Mã biến thể khi để trống thì nên tự tạo 1 biển thể mặc định (do không phải sp nào cũng có nhiều biến thể?)
    IF p_Ma_bien_the IS NULL OR CHAR_LENGTH(TRIM(p_Ma_bien_the)) = 0 THEN
        SET p_Ma_bien_the = 'B_DEFAULT';
        SET p_Mau_sac = 'Mac dinh';
        SET p_Kich_co = 'Mac dinh';
    -- Khi có mã biến thể thì màu sắc kích cỡ không đc để trống
    ELSEIF p_Mau_sac IS NULL OR CHAR_LENGTH(TRIM(p_Mau_sac)) = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Màu sắc không được để trống khi khai báo biến thể.';
    ELSEIF p_Kich_co IS NULL OR CHAR_LENGTH(TRIM(p_Kich_co)) = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Kích cỡ không được để trống khi khai báo biến thể.';
    END IF;

    -- Kiểm tra giá bán > 0 và số lượng tồn kho >= 0
    IF p_Gia_ban_hien_tai IS NULL OR p_Gia_ban_hien_tai <= 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Giá bán hiện tại phải lớn hơn 0.';
    END IF;

    IF p_So_luong_ton_kho IS NULL OR p_So_luong_ton_kho < 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Số lượng tồn kho phải lớn hơn hoặc bằng 0.';
    END IF;

    -- Kiểm tra trạng thái sản phẩm
    IF p_Trang_thai_san_pham IS NULL OR p_Trang_thai_san_pham NOT IN ('Đang bán', 'Hết hàng', 'Đã ẩn', 'Tạm ngưng bán', 'Đang chờ duyệt', 'Bị khóa') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Trạng thái sản phẩm không hợp lệ.';
    END IF;

    -- Kiểm tra trùng khóa chính và tồn tại khóa ngoại
    IF EXISTS (SELECT 1 FROM San_pham WHERE Ma_San_pham = TRIM(p_Ma_San_pham)) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã sản phẩm đã tồn tại trong hệ thống.';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM Danh_muc WHERE Ma_Danh_muc = TRIM(p_Ma_Danh_muc)) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã danh mục không tồn tại.';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM Cua_hang WHERE ID_Cua_hang = TRIM(p_ID_Cua_hang)) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: ID cửa hàng không tồn tại.';
    END IF;

     
        INSERT INTO San_pham (
            Ma_San_pham, Ten_san_pham, Mo_ta_san_pham, Gia_ban_hien_tai,
            Trang_thai_san_pham, Ma_Danh_muc, ID_Cua_hang
        ) VALUES (
            TRIM(p_Ma_San_pham), TRIM(p_Ten_san_pham), TRIM(p_Mo_ta_san_pham), p_Gia_ban_hien_tai,
            p_Trang_thai_san_pham, p_Ma_Danh_muc, p_ID_Cua_hang
        );

        INSERT INTO Bien_the_san_pham (
            Ma_San_pham, Ma_bien_the, Mau_sac, Kich_co, So_luong_ton_kho
        ) VALUES (
            TRIM(p_Ma_San_pham), TRIM(p_Ma_bien_the), TRIM(p_Mau_sac), TRIM(p_Kich_co), p_So_luong_ton_kho
        );
    COMMIT;
END //

-- Sửa sản phẩm
DROP PROCEDURE IF EXISTS sp_SuaSanPham //
CREATE PROCEDURE sp_SuaSanPham (
    IN p_Ma_San_pham CHAR(9),
    IN p_Ten_san_pham VARCHAR(255),
    IN p_Mo_ta_san_pham TEXT,
    IN p_Gia_ban_hien_tai DECIMAL(10, 2),
    IN p_Trang_thai_san_pham VARCHAR(50),
    IN p_Ma_Danh_muc CHAR(9)
)
BEGIN
    -- Kiểm tra sản phẩm tồn tại
    IF NOT EXISTS (SELECT 1 FROM San_pham WHERE Ma_San_pham = p_Ma_San_pham) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Không tìm thấy mã sản phẩm cần cập nhật.';
    END IF;

    -- Kiểm tra dữ liệu đầu vào
    IF p_Ten_san_pham IS NULL OR CHAR_LENGTH(TRIM(p_Ten_san_pham)) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Tên sản phẩm mới không được để trống.';
    END IF;

    IF p_Mo_ta_san_pham IS NULL OR CHAR_LENGTH(TRIM(p_Mo_ta_san_pham)) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mô tả sản phẩm mới không được để trống.';
    END IF;

    IF p_Gia_ban_hien_tai IS NULL OR p_Gia_ban_hien_tai <= 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Giá bán hiện tại phải lớn hơn 0.';
    END IF;

    IF p_Trang_thai_san_pham IS NULL OR p_Trang_thai_san_pham NOT IN ('Đang bán', 'Hết hàng', 'Đã ẩn', 'Tạm ngưng bán', 'Đang chờ duyệt', 'Bị khóa') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Trạng thái sản phẩm không hợp lệ.';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM Danh_muc WHERE Ma_Danh_muc = p_Ma_Danh_muc) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã danh mục mới không tồn tại.';
    END IF;

    -- Tiến hành sửa
    UPDATE San_pham
    SET Ten_san_pham = TRIM(p_Ten_san_pham),
        Mo_ta_san_pham = TRIM(p_Mo_ta_san_pham),
        Gia_ban_hien_tai = p_Gia_ban_hien_tai,
        Trang_thai_san_pham = p_Trang_thai_san_pham,
        Ma_Danh_muc = p_Ma_Danh_muc
    WHERE Ma_San_pham = p_Ma_San_pham;
END //

-- Xóa sản phẩm
DROP PROCEDURE IF EXISTS sp_XoaSanPham //
CREATE PROCEDURE sp_XoaSanPham (
    IN p_Ma_San_pham CHAR(9)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    -- Kiểm tra sản phẩm tồn tại
    IF NOT EXISTS (SELECT 1 FROM San_pham WHERE Ma_San_pham = p_Ma_San_pham) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Không tìm thấy mã sản phẩm cần xóa.';
    END IF;

    -- Kiểm tra ràng buộc lịch sử giao dịch / giỏ hàng / đánh giá
    IF EXISTS (SELECT 1 FROM Chua_san_pham WHERE Ma_San_pham = p_Ma_San_pham) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Không thể xóa sản phẩm đã phát sinh trong đơn hàng. Hãy chuyển trạng thái sang "Đã ẩn" hoặc "Tạm ngưng bán".';
    END IF;

    IF EXISTS (SELECT 1 FROM Danh_gia WHERE Ma_San_pham = p_Ma_San_pham) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Không thể xóa sản phẩm đã có đánh giá từ khách hàng.';
    END IF;

    -- Xóa các bản ghi phụ thuộc (giỏ hàng, biến thể) rồi xóa sản phẩm
    
        DELETE FROM Co WHERE Ma_San_pham = p_Ma_San_pham;
        DELETE FROM Bien_the_san_pham WHERE Ma_San_pham = p_Ma_San_pham;
        DELETE FROM San_pham WHERE Ma_San_pham = p_Ma_San_pham;
    COMMIT;
END //

DELIMITER ;

-- 2.2.1. Trigger ngăn việc chuyển trạng thái đơn hàng sang đang giao hàng khi giao dịch thanh toán có trạng thái thất bại/đã hủy
DELIMITER //

DROP TRIGGER IF EXISTS trg_DonHang_KhongChoGiaoKhiThanhToanLoi //
CREATE TRIGGER trg_DonHang_KhongChoGiaoKhiThanhToanLoi
BEFORE UPDATE ON Don_hang
FOR EACH ROW
BEGIN
    DECLARE v_Trang_thai VARCHAR(20) DEFAULT NULL;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Trang_thai = NULL;
    IF NEW.Trang_thai_don = 'Đang giao hàng' THEN
        SELECT Trang_thai_giao_dich INTO v_Trang_thai
        FROM Giao_dich_thanh_toan WHERE Ma_Don_hang = NEW.Ma_Don_hang FOR SHARE;
        IF v_Trang_thai IN ('Thất bại', 'Đã hủy') THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Lỗi: Không thể giao hàng vì thanh toán đã Thất bại hoặc Đã hủy.';
        END IF;
    END IF;
END //
DELIMITER ;

DELIMITER //
DROP TRIGGER IF EXISTS trg_GiaoDich_KiemTra_Insert //
CREATE TRIGGER trg_GiaoDich_KiemTra_Insert
BEFORE INSERT ON Giao_dich_thanh_toan FOR EACH ROW
BEGIN
    DECLARE v_Trang_thai VARCHAR(20) DEFAULT NULL;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Trang_thai = NULL;
    SELECT Trang_thai_don INTO v_Trang_thai FROM Don_hang
    WHERE Ma_Don_hang = NEW.Ma_Don_hang FOR UPDATE;
    IF v_Trang_thai = 'Đang giao hàng' AND NEW.Trang_thai_giao_dich IN ('Thất bại','Đã hủy') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Không thể lưu thanh toán lỗi cho đơn đang giao hàng.';
    END IF;
END //
DROP TRIGGER IF EXISTS trg_GiaoDich_KiemTra_Update //
CREATE TRIGGER trg_GiaoDich_KiemTra_Update
BEFORE UPDATE ON Giao_dich_thanh_toan FOR EACH ROW
BEGIN
    DECLARE v_Trang_thai VARCHAR(20) DEFAULT NULL;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Trang_thai = NULL;
    SELECT Trang_thai_don INTO v_Trang_thai FROM Don_hang
    WHERE Ma_Don_hang = NEW.Ma_Don_hang FOR UPDATE;
    IF v_Trang_thai = 'Đang giao hàng' AND NEW.Trang_thai_giao_dich IN ('Thất bại','Đã hủy') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Không thể lưu thanh toán lỗi cho đơn đang giao hàng.';
    END IF;
END //
DELIMITER ;

-- 2.2.2. Trigger tự động cập nhật tổng thanh toán sau khi thêm xóa sửa sản phẩm
-- ============================================================
-- Trigger tren Chua_san_pham
-- ============================================================
DROP TRIGGER IF EXISTS trg_CTDH_After_Insert;
DROP TRIGGER IF EXISTS trg_CTDH_After_Update;
DROP TRIGGER IF EXISTS trg_CTDH_After_Delete;
DELIMITER //
CREATE TRIGGER trg_CTDH_After_Insert
AFTER INSERT ON Chua_san_pham
FOR EACH ROW
BEGIN
    DECLARE v_Tong DECIMAL(14,2);
    -- Tinh B (Tong_tien_hang) truoc, khong doc lai cot tong
    SET v_Tong = (SELECT IFNULL(SUM(c.So_luong_mua * c.Don_gia_luc_mua), 0)
                  FROM Chua_san_pham c
                  WHERE c.Ma_Don_hang = NEW.Ma_Don_hang);
    -- Roi moi tinh A (Tong_thanh_toan) tu B
    UPDATE Don_hang
    SET Tong_tien_hang = v_Tong,
        Tong_thanh_toan = v_Tong + Phi_van_chuyen
            - (SELECT IFNULL(SUM(a.So_tien_duoc_giam), 0)
               FROM Ap_dung a
               WHERE a.Ma_Don_hang = NEW.Ma_Don_hang)
    WHERE Ma_Don_hang = NEW.Ma_Don_hang;
END //
CREATE TRIGGER trg_CTDH_After_Update
AFTER UPDATE ON Chua_san_pham
FOR EACH ROW
BEGIN
    DECLARE v_Tong DECIMAL(14,2);
    -- Neu dong bi doi sang don khac: tinh lai don CU truoc
    IF NOT (OLD.Ma_Don_hang <=> NEW.Ma_Don_hang) THEN
        SET v_Tong = (SELECT IFNULL(SUM(c.So_luong_mua * c.Don_gia_luc_mua), 0)
                      FROM Chua_san_pham c
                      WHERE c.Ma_Don_hang = OLD.Ma_Don_hang);
        UPDATE Don_hang
        SET Tong_tien_hang = v_Tong,
            Tong_thanh_toan = v_Tong + Phi_van_chuyen
                - (SELECT IFNULL(SUM(a.So_tien_duoc_giam), 0)
                   FROM Ap_dung a
                   WHERE a.Ma_Don_hang = OLD.Ma_Don_hang)
        WHERE Ma_Don_hang = OLD.Ma_Don_hang;
    END IF;
    -- Tinh lai don MOI
    SET v_Tong = (SELECT IFNULL(SUM(c.So_luong_mua * c.Don_gia_luc_mua), 0)
                  FROM Chua_san_pham c
                  WHERE c.Ma_Don_hang = NEW.Ma_Don_hang);
    UPDATE Don_hang
    SET Tong_tien_hang = v_Tong,
        Tong_thanh_toan = v_Tong + Phi_van_chuyen
            - (SELECT IFNULL(SUM(a.So_tien_duoc_giam), 0)
               FROM Ap_dung a
               WHERE a.Ma_Don_hang = NEW.Ma_Don_hang)
    WHERE Ma_Don_hang = NEW.Ma_Don_hang;
END //
CREATE TRIGGER trg_CTDH_After_Delete
AFTER DELETE ON Chua_san_pham
FOR EACH ROW
BEGIN
    DECLARE v_Tong DECIMAL(14,2);
    SET v_Tong = (SELECT IFNULL(SUM(c.So_luong_mua * c.Don_gia_luc_mua), 0)
                  FROM Chua_san_pham c
                  WHERE c.Ma_Don_hang = OLD.Ma_Don_hang);
    UPDATE Don_hang
    SET Tong_tien_hang = v_Tong,
        Tong_thanh_toan = v_Tong + Phi_van_chuyen
            - (SELECT IFNULL(SUM(a.So_tien_duoc_giam), 0)
               FROM Ap_dung a
               WHERE a.Ma_Don_hang = OLD.Ma_Don_hang)
    WHERE Ma_Don_hang = OLD.Ma_Don_hang;
END //
-- ============================================================
-- Trigger tren Ap_dung: voucher thay doi -> Tong_thanh_toan doi
-- ============================================================
DROP TRIGGER IF EXISTS trg_ApDung_After_Insert //
DROP TRIGGER IF EXISTS trg_ApDung_After_Update //
DROP TRIGGER IF EXISTS trg_ApDung_After_Delete //
CREATE TRIGGER trg_ApDung_After_Insert
AFTER INSERT ON Ap_dung
FOR EACH ROW
BEGIN
    UPDATE Don_hang
    SET Tong_thanh_toan = Tong_tien_hang + Phi_van_chuyen
        - (SELECT IFNULL(SUM(a.So_tien_duoc_giam), 0)
           FROM Ap_dung a
           WHERE a.Ma_Don_hang = NEW.Ma_Don_hang)
    WHERE Ma_Don_hang = NEW.Ma_Don_hang;
END //
CREATE TRIGGER trg_ApDung_After_Update
AFTER UPDATE ON Ap_dung
FOR EACH ROW
BEGIN
    IF NOT (OLD.Ma_Don_hang <=> NEW.Ma_Don_hang) THEN
        UPDATE Don_hang
        SET Tong_thanh_toan = Tong_tien_hang + Phi_van_chuyen
            - (SELECT IFNULL(SUM(a.So_tien_duoc_giam), 0)
               FROM Ap_dung a
               WHERE a.Ma_Don_hang = OLD.Ma_Don_hang)
        WHERE Ma_Don_hang = OLD.Ma_Don_hang;
    END IF;
    UPDATE Don_hang
    SET Tong_thanh_toan = Tong_tien_hang + Phi_van_chuyen
        - (SELECT IFNULL(SUM(a.So_tien_duoc_giam), 0)
           FROM Ap_dung a
           WHERE a.Ma_Don_hang = NEW.Ma_Don_hang)
    WHERE Ma_Don_hang = NEW.Ma_Don_hang;
END //
CREATE TRIGGER trg_ApDung_After_Delete
AFTER DELETE ON Ap_dung
FOR EACH ROW
BEGIN
    UPDATE Don_hang
    SET Tong_thanh_toan = Tong_tien_hang + Phi_van_chuyen
        - (SELECT IFNULL(SUM(a.So_tien_duoc_giam), 0)
           FROM Ap_dung a
           WHERE a.Ma_Don_hang = OLD.Ma_Don_hang)
    WHERE Ma_Don_hang = OLD.Ma_Don_hang;
END //
DELIMITER ;

-- Stored Procedure 2.3.1 Thống kê sản phẩm top doanh thu theo shop

DELIMITER //

DROP PROCEDURE IF EXISTS sp_ThongKeTopSanPhamTheoShop //
CREATE PROCEDURE sp_ThongKeTopSanPhamTheoShop (
    IN p_ID_Cua_hang CHAR(9),          -- NULL = tat ca shop
    IN p_Min_Doanh_Thu DECIMAL(12,2),
    IN p_Top_N INT
)
BEGIN
    IF p_Min_Doanh_Thu IS NULL OR p_Min_Doanh_Thu < 0 THEN 
        SET p_Min_Doanh_Thu = 0; 
    END IF;
    IF p_Top_N IS NULL OR p_Top_N <= 0 THEN 
        SET p_Top_N = 10; 
    END IF;

    WITH DoanhThu AS (
        SELECT ch.ID_Cua_hang, ch.Ten_Shop, sp.Ma_San_pham, sp.Ten_san_pham,
               COUNT(DISTINCT dh.Ma_Don_hang)              AS So_don_hang,
               SUM(csp.So_luong_mua)                       AS Tong_so_luong_ban,
               ROUND(AVG(csp.Don_gia_luc_mua), 2)          AS Don_gia_trung_binh,
               SUM(csp.So_luong_mua * csp.Don_gia_luc_mua) AS Tong_doanh_thu
        FROM Cua_hang ch
        INNER JOIN San_pham sp       ON sp.ID_Cua_hang  = ch.ID_Cua_hang
        INNER JOIN Chua_san_pham csp ON csp.Ma_San_pham = sp.Ma_San_pham
        INNER JOIN Don_hang dh       ON dh.Ma_Don_hang  = csp.Ma_Don_hang
        WHERE dh.Trang_thai_don IN ('Giao hàng thành công', 'Đã hoàn thành')
          AND (p_ID_Cua_hang IS NULL OR ch.ID_Cua_hang = p_ID_Cua_hang)
        GROUP BY ch.ID_Cua_hang, ch.Ten_Shop, sp.Ma_San_pham, sp.Ten_san_pham
        HAVING SUM(csp.So_luong_mua * csp.Don_gia_luc_mua) >= p_Min_Doanh_Thu
    ),
    XepHang AS (
        SELECT d.*,
               ROW_NUMBER() OVER (PARTITION BY d.ID_Cua_hang
                                  ORDER BY d.Tong_doanh_thu DESC, d.Tong_so_luong_ban DESC) AS Thu_hang
        FROM DoanhThu d
    )
    SELECT ID_Cua_hang, Ten_Shop, Thu_hang, Ma_San_pham, Ten_san_pham,
           So_don_hang, Tong_so_luong_ban, Don_gia_trung_binh, Tong_doanh_thu
    FROM XepHang
    WHERE Thu_hang <= p_Top_N
    ORDER BY Ten_Shop, Thu_hang;
END //
DELIMITER ;


-- 2.3.2. Lấy thông tin chi tiết đơn hàng
DROP PROCEDURE IF EXISTS sp_LayChiTietDonHangTheoKhachHang;
DELIMITER //
CREATE PROCEDURE sp_LayChiTietDonHangTheoKhachHang (
    IN p_ID_Khach_hang CHAR(9)          -- phai la CHAR(9) cho khop cot ID_Khach_hang
)
BEGIN
    SELECT
        dh.Ma_Don_hang,
        dh.Ngay_dat_don,
        dh.Trang_thai_don,
        dh.Phi_van_chuyen,
        sp.Ma_San_pham,
        sp.Ten_san_pham,
        CASE WHEN ct.Ma_bien_the = 'B_DEFAULT' THEN NULL ELSE bt.Mau_sac      END AS Mau_sac,
        CASE WHEN ct.Ma_bien_the = 'B_DEFAULT' THEN NULL ELSE bt.Kich_co      END AS Kich_co,
        ct.So_luong_mua,
        ct.Don_gia_luc_mua
    FROM Don_hang dh
    INNER JOIN Chua_san_pham ct      ON ct.Ma_Don_hang  = dh.Ma_Don_hang
    INNER JOIN San_pham sp           ON sp.Ma_San_pham  = ct.Ma_San_pham
    INNER JOIN Bien_the_san_pham bt  ON bt.Ma_San_pham  = ct.Ma_San_pham
                                    AND bt.Ma_bien_the  = ct.Ma_bien_the
    WHERE dh.ID_Khach_hang = p_ID_Khach_hang
    ORDER BY dh.Ngay_dat_don DESC, dh.Ma_Don_hang, sp.Ma_San_pham;
END //
DELIMITER ;

-- 2.4.1. Kiểm tra danh sách các voucher áp dụng cho 1 đơn hàng.
USE shop;

DROP FUNCTION IF EXISTS FN_DemVoucherKhaDung;

DELIMITER $$
CREATE FUNCTION FN_DemVoucherKhaDung (p_Ma_Don_hang CHAR(9))
RETURNS INT
NOT DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_khach      CHAR(9)        DEFAULT NULL;
    DECLARE v_ngay_dat   DATETIME       DEFAULT NULL;
    DECLARE v_tong       DECIMAL(18,2)  DEFAULT 0;
    DECLARE v_da_dung    INT            DEFAULT 0;
    DECLARE v_ket_qua    INT            DEFAULT 0;
    DECLARE v_ma         CHAR(9);
    DECLARE v_phan_tram  DECIMAL(5,2);
    DECLARE v_giam_toi_da DECIMAL(12,2);
    DECLARE v_shop       CHAR(9);
    DECLARE v_done       BOOLEAN        DEFAULT FALSE;

    DECLARE cur_voucher CURSOR FOR
        SELECT v.Ma_Voucher, v.Phan_tram_giam, v.Gia_tri_giam_toi_da, v.ID_Cua_hang
        FROM Voucher v
        INNER JOIN Luu l ON l.Ma_Voucher = v.Ma_Voucher
        WHERE l.ID_Khach_hang = v_khach
          AND v_ngay_dat BETWEEN v.Thoi_gian_bat_dau AND v.Thoi_gian_ket_thuc
          AND v_ngay_dat BETWEEN l.Ngay_luu_ma
                             AND DATE_ADD(l.Ngay_luu_ma, INTERVAL v.So_ngay_hieu_luc DAY)
          AND (SELECT COUNT(*) FROM Ap_dung a WHERE a.Ma_Voucher = v.Ma_Voucher) < v.So_luong_phat_hanh
          AND NOT EXISTS (SELECT 1 FROM Ap_dung a
                          WHERE a.Ma_Voucher = v.Ma_Voucher
                            AND a.Ma_Don_hang = TRIM(p_Ma_Don_hang));

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;

    IF p_Ma_Don_hang IS NULL OR CHAR_LENGTH(TRIM(p_Ma_Don_hang)) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã đơn hàng không hợp lệ.';
    END IF;

    SET v_khach    = (SELECT ID_Khach_hang FROM Don_hang WHERE Ma_Don_hang = TRIM(p_Ma_Don_hang));
    SET v_ngay_dat = (SELECT Ngay_dat_don  FROM Don_hang WHERE Ma_Don_hang = TRIM(p_Ma_Don_hang));

    IF v_khach IS NULL OR v_ngay_dat IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Đơn hàng không tồn tại.';
    END IF;

    SET v_tong = (SELECT COALESCE(SUM(So_luong_mua * Don_gia_luc_mua), 0)
                  FROM Chua_san_pham WHERE Ma_Don_hang = TRIM(p_Ma_Don_hang));
    IF v_tong <= 0 THEN
        RETURN 0;
    END IF;

    SET v_da_dung = (SELECT COUNT(*) FROM Ap_dung WHERE Ma_Don_hang = TRIM(p_Ma_Don_hang));
    IF v_da_dung >= 2 THEN
        RETURN 0;
    END IF;

    OPEN cur_voucher;
    doc_voucher: LOOP
        FETCH cur_voucher INTO v_ma, v_phan_tram, v_giam_toi_da, v_shop;
        IF v_done THEN
            LEAVE doc_voucher;
        END IF;

        IF LEAST(v_tong * v_phan_tram / 100, v_giam_toi_da) > 0 THEN
            IF v_shop IS NULL
               OR EXISTS (SELECT 1 FROM Chua_san_pham c
                          INNER JOIN San_pham s ON s.Ma_San_pham = c.Ma_San_pham
                          WHERE c.Ma_Don_hang = TRIM(p_Ma_Don_hang)
                            AND s.ID_Cua_hang = v_shop)
            THEN
                SET v_ket_qua = v_ket_qua + 1;
            END IF;
        END IF;
    END LOOP;
    CLOSE cur_voucher;

    RETURN v_ket_qua;
END$$
DELIMITER ;


DROP FUNCTION IF EXISTS FN_TinhDoanhThuCuaShop;
DELIMITER $$
CREATE FUNCTION FN_TinhDoanhThuCuaShop (
    p_ID_Cua_hang VARCHAR(255),
    p_Tu_ngay     DATE,
    p_Den_ngay    DATE
)
RETURNS DECIMAL(18,2)
NOT DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_Tong      DECIMAL(18,2) DEFAULT 0;
    DECLARE v_Kiem_tra  DECIMAL(18,2) DEFAULT 0;
    DECLARE v_So_dong   INT DEFAULT 0;
    DECLARE v_SL        INT;
    DECLARE v_Don_gia   DECIMAL(12,2);
    DECLARE v_done      BOOLEAN DEFAULT FALSE;
    -- Con tro: quet tung dong hang cua shop trong khoang thoi gian
    DECLARE cur_dong_hang CURSOR FOR
        SELECT c.So_luong_mua, c.Don_gia_luc_mua
        FROM Chua_san_pham c
        INNER JOIN San_pham s ON s.Ma_San_pham = c.Ma_San_pham
        INNER JOIN Don_hang d ON d.Ma_Don_hang = c.Ma_Don_hang
        WHERE s.ID_Cua_hang = TRIM(p_ID_Cua_hang)
          AND d.Trang_thai_don IN ('Giao hàng thành công', 'Đã hoàn thành')
          AND d.Ngay_dat_don >= p_Tu_ngay
          AND d.Ngay_dat_don <  DATE_ADD(p_Den_ngay, INTERVAL 1 DAY);
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;
    -- ===== 1. Kiem tra tham so dau vao =====
    IF p_ID_Cua_hang IS NULL OR CHAR_LENGTH(TRIM(p_ID_Cua_hang)) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã cửa hàng không được để trống.';
    END IF;
    IF CHAR_LENGTH(TRIM(p_ID_Cua_hang)) <> 9 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã cửa hàng phải có 9 ký tự.';
    END IF;
    IF p_Tu_ngay IS NULL OR p_Den_ngay IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Ngày bắt đầu và ngày kết thúc không được để trống.';
    END IF;
    IF p_Tu_ngay > p_Den_ngay THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.';
    END IF;
    IF p_Tu_ngay < '1000-01-01' OR p_Den_ngay >= '9999-12-31' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Khoảng ngày vượt giới hạn hỗ trợ.';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM Cua_hang WHERE ID_Cua_hang = TRIM(p_ID_Cua_hang)) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Cửa hàng không tồn tại.';
    END IF;
    -- ===== 2. Tinh bang con tro + LOOP =====
    OPEN cur_dong_hang;
    tinh_doanh_thu: LOOP
        FETCH cur_dong_hang INTO v_SL, v_Don_gia;
        IF v_done THEN
            LEAVE tinh_doanh_thu;
        END IF;
        SET v_So_dong = v_So_dong + 1;
        SET v_Tong = v_Tong + (v_SL * v_Don_gia);
    END LOOP;
    CLOSE cur_dong_hang;
    IF v_So_dong = 0 THEN
        RETURN 0;   -- shop khong co don nao trong khoang thoi gian
    END IF;
    -- ===== 3. Truy van kiem tra lai ket qua vua tinh =====
    SET v_Kiem_tra = (SELECT COALESCE(SUM(c.So_luong_mua * c.Don_gia_luc_mua), 0)
                      FROM Chua_san_pham c
                      INNER JOIN San_pham s ON s.Ma_San_pham = c.Ma_San_pham
                      INNER JOIN Don_hang d ON d.Ma_Don_hang = c.Ma_Don_hang
                      WHERE s.ID_Cua_hang = TRIM(p_ID_Cua_hang)
                        AND d.Trang_thai_don IN ('Giao hàng thành công', 'Đã hoàn thành')
                        AND d.Ngay_dat_don >= p_Tu_ngay
                        AND d.Ngay_dat_don <  DATE_ADD(p_Den_ngay, INTERVAL 1 DAY));
    IF v_Tong <> v_Kiem_tra THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Kết quả tính bằng con trỏ không khớp với truy vấn kiểm tra.';
    END IF;
    RETURN v_Tong;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS sp_LayDanhSachSanPhamTheoShop;

DELIMITER //
CREATE PROCEDURE sp_LayDanhSachSanPhamTheoShop (
    IN p_ID_Cua_hang CHAR(9)
)
BEGIN
    -- Kiem tra tham so
    IF p_ID_Cua_hang IS NULL OR CHAR_LENGTH(TRIM(p_ID_Cua_hang)) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Mã cửa hàng không được để trống.';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM Cua_hang WHERE ID_Cua_hang = TRIM(p_ID_Cua_hang)) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lỗi: Cửa hàng không tồn tại.';
    END IF;

    -- Danh sach san pham + tong ton kho (ton kho nam o tung bien the)
    SELECT
        sp.Ma_San_pham,
        sp.Ten_san_pham,
        dm.Ten_danh_muc,
        sp.Gia_ban_hien_tai,
        COALESCE(SUM(bt.So_luong_ton_kho), 0) AS So_luong_ton_kho,
        sp.Trang_thai_san_pham
    FROM San_pham sp
    INNER JOIN Danh_muc dm         ON dm.Ma_Danh_muc = sp.Ma_Danh_muc
    LEFT JOIN Bien_the_san_pham bt ON bt.Ma_San_pham = sp.Ma_San_pham
    WHERE sp.ID_Cua_hang = TRIM(p_ID_Cua_hang)
    GROUP BY sp.Ma_San_pham, sp.Ten_san_pham, dm.Ten_danh_muc,
             sp.Gia_ban_hien_tai, sp.Trang_thai_san_pham
    ORDER BY sp.Ten_san_pham;
END //
DELIMITER ;
