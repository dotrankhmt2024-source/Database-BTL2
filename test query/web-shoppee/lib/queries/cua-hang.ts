import { queryRows } from '@/lib/db';
import type { CuaHang } from '@/types/models';

const COT_CUA_HANG = `
    ID_Cua_hang, Ten_Shop, Anh_dai_dien_Shop, So_dien_thoai,
    Dia_chi_Shop, Loai_shop, Mo_ta_Shop, ID_Nha_dieu_hanh
`;

/** Danh sách cửa hàng (dùng cho dropdown chọn shop khi demo). */
export async function layDanhSachCuaHang(): Promise<CuaHang[]> {
    return queryRows<CuaHang>(`SELECT ${COT_CUA_HANG} FROM Cua_hang ORDER BY Ten_Shop`);
}

export async function layCuaHang(idCuaHang: string): Promise<CuaHang | null> {
    const [row] = await queryRows<CuaHang>(
        `SELECT ${COT_CUA_HANG} FROM Cua_hang WHERE ID_Cua_hang = ?`,
        [idCuaHang]
    );
    return row ?? null;
}

/**
 * Doanh thu của shop trong khoảng ngày — gọi function FN_TinhDoanhThuCuaShop
 * (function tự kiểm tra tham số và SIGNAL nếu shop không tồn tại).
 */
export async function tinhDoanhThuCuaShop(params: {
    idCuaHang: string;
    tuNgay: string;
    denNgay: string;
}): Promise<number> {
    const [row] = await queryRows<{ DoanhThu: number | string | null }>(
        'SELECT FN_TinhDoanhThuCuaShop(?, ?, ?) AS DoanhThu',
        [params.idCuaHang, params.tuNgay, params.denNgay]
    );
    return Number(row?.DoanhThu ?? 0);
}
