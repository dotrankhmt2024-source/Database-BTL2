import type { RowDataPacket } from 'mysql2';
import { callProcedure, queryRows } from '@/lib/db';
import type {
    BienThe,
    CapNhatSanPhamInput,
    SanPham,
    SanPhamChiTiet,
    SanPhamRow,
    TaoSanPhamInput,
} from '@/types/models';

export interface TimKiemSanPhamParams {
    idCuaHang: string;
    tuKhoa?: string;
    trangThai?: string;
    page: number;
    pageSize: number;
}

/** Chuẩn hoá chuỗi để tìm không dấu: "Áo Thun" -> "ao thun". */
function chuanHoaTimKiem(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim();
}

/** Toàn bộ sản phẩm của 1 shop (gọi sp_LayDanhSachSanPhamTheoShop). */
export async function layDanhSachSanPhamTheoShop(idCuaHang: string): Promise<SanPhamRow[]> {
    return callProcedure<SanPhamRow>('CALL sp_LayDanhSachSanPhamTheoShop(?)', [idCuaHang]);
}

/**
 * Danh sách sản phẩm cho bảng: tìm theo từ khoá, lọc trạng thái, phân trang.
 *
 * Vì sp_LayDanhSachSanPhamTheoShop chỉ nhận mỗi mã shop (không có tham số
 * từ khoá / LIMIT-OFFSET), phần lọc và cắt trang đang làm ở đây trên kết quả
 * procedure trả về. Với dữ liệu đồ án (vài sản phẩm/shop) là ổn.
 *
 * Nếu sau này cần tối ưu: thêm p_Tu_khoa, p_Trang_thai, p_Limit, p_Offset vào
 * procedure rồi chuyển hẳn phần lọc/xuống SQL, bỏ đoạn filter/slice bên dưới.
 */
export async function timKiemSanPham(
    params: TimKiemSanPhamParams
): Promise<{ items: SanPhamRow[]; total: number }> {
    const tatCa = await layDanhSachSanPhamTheoShop(params.idCuaHang);
    const tuKhoa = chuanHoaTimKiem(params.tuKhoa ?? '');

    const daLoc = tatCa.filter((sanPham) => {
        if (params.trangThai && sanPham.Trang_thai_san_pham !== params.trangThai) {
            return false;
        }
        if (!tuKhoa) return true;
        return (
            chuanHoaTimKiem(sanPham.Ten_san_pham).includes(tuKhoa) ||
            chuanHoaTimKiem(sanPham.Ma_San_pham).includes(tuKhoa)
        );
    });

    const batDau = (params.page - 1) * params.pageSize;
    return {
        items: daLoc.slice(batDau, batDau + params.pageSize),
        total: daLoc.length,
    };
}

const SQL_SAN_PHAM = `
    SELECT sp.Ma_San_pham, sp.Ten_san_pham, sp.Mo_ta_san_pham, sp.Gia_ban_hien_tai,
           sp.Trang_thai_san_pham, sp.Ma_Danh_muc, sp.ID_Cua_hang, dm.Ten_danh_muc
    FROM San_pham sp
    INNER JOIN Danh_muc dm ON dm.Ma_Danh_muc = sp.Ma_Danh_muc
    WHERE sp.Ma_San_pham = ?
`;

type SanPhamDbRow = SanPham & { Ten_danh_muc: string };

/** Chi tiết sản phẩm + toàn bộ biến thể; null nếu không tồn tại. */
export async function layChiTietSanPham(maSanPham: string): Promise<SanPhamChiTiet | null> {
    const [row] = await queryRows<SanPhamDbRow>(SQL_SAN_PHAM, [maSanPham]);
    if (!row) return null;
    const bienThe = await layBienTheSanPham(maSanPham);
    return { ...row, bienThe };
}

export async function layBienTheSanPham(maSanPham: string): Promise<BienThe[]> {
    return queryRows<BienThe>(
        `SELECT Ma_San_pham, Ma_bien_the, Mau_sac, Kich_co, So_luong_ton_kho
         FROM Bien_the_san_pham
         WHERE Ma_San_pham = ?
         ORDER BY Mau_sac, Kich_co`,
        [maSanPham]
    );
}

export async function kiemTraSanPhamTonTai(maSanPham: string): Promise<boolean> {
    const rows = await queryRows<RowDataPacket>(
        'SELECT 1 AS tonTai FROM San_pham WHERE Ma_San_pham = ?',
        [maSanPham]
    );
    return rows.length > 0;
}

/**
 * Thêm sản phẩm + biến thể đầu tiên — gọi sp_ThemSanPham.
 * Procedure tự START TRANSACTION / ROLLBACK nên không cần transaction ở đây.
 * Procedure cũng tự tạo biến thể mặc định nếu Ma_bien_the bỏ trống.
 */
export async function themSanPham(input: TaoSanPhamInput): Promise<void> {
    await callProcedure('CALL sp_ThemSanPham(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
        input.Ma_San_pham,
        input.Ten_san_pham,
        input.Mo_ta_san_pham,
        input.Gia_ban_hien_tai,
        input.Trang_thai_san_pham,
        input.Ma_Danh_muc,
        input.ID_Cua_hang,
        input.Ma_bien_the ?? null,
        input.Mau_sac ?? null,
        input.Kich_co ?? null,
        input.So_luong_ton_kho,
    ]);
}

/** Sửa sản phẩm — gọi sp_SuaSanPham (procedure yêu cầu đủ 6 tham số). */
export async function suaSanPham(input: CapNhatSanPhamInput): Promise<void> {
    await callProcedure('CALL sp_SuaSanPham(?, ?, ?, ?, ?, ?)', [
        input.Ma_San_pham,
        input.Ten_san_pham,
        input.Mo_ta_san_pham,
        input.Gia_ban_hien_tai,
        input.Trang_thai_san_pham,
        input.Ma_Danh_muc,
    ]);
}

/**
 * Xoá sản phẩm — gọi sp_XoaSanPham.
 * Procedure sẽ SIGNAL nếu sản phẩm đã phát sinh trong đơn hàng / có đánh giá;
 * lỗi đó được map thành HTTP 400 kèm message tiếng Việt.
 */
export async function xoaSanPham(maSanPham: string): Promise<void> {
    await callProcedure('CALL sp_XoaSanPham(?)', [maSanPham]);
}
