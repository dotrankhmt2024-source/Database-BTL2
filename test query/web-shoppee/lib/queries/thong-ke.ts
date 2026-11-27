import { callProcedure } from '@/lib/db';
import type { TopSanPham } from '@/types/models';

/**
 * Top sản phẩm theo doanh thu của 1 shop (gọi sp_ThongKeTopSanPhamTheoShop).
 * idCuaHang = null -> thống kê tất cả shop (procedure cho phép p_ID_Cua_hang NULL).
 */
export async function thongKeTopSanPham(params: {
    idCuaHang: string | null;
    minDoanhThu: number;
    topN: number;
}): Promise<TopSanPham[]> {
    return callProcedure<TopSanPham>('CALL sp_ThongKeTopSanPhamTheoShop(?, ?, ?)', [
        params.idCuaHang,
        params.minDoanhThu,
        params.topN,
    ]);
}
