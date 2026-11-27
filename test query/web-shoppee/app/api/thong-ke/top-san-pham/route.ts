import { connection } from 'next/server';
import { handle, ok } from '@/lib/api/response';
import { optionalId, requireNumber } from '@/lib/api/validate';
import { thongKeTopSanPham } from '@/lib/queries/thong-ke';

/**
 * GET /api/thong-ke/top-san-pham?shopId=SH0000001&minDoanhThu=0&topN=10
 * shopId bỏ trống = thống kê tất cả shop (procedure cho phép NULL).
 */
export async function GET(request: Request) {
    return handle(async () => {
        await connection();

        const { searchParams } = new URL(request.url);
        const idCuaHang = optionalId(searchParams.get('shopId'), 'shopId');

        const minDoanhThuRaw = searchParams.get('minDoanhThu');
        const minDoanhThu = minDoanhThuRaw
            ? requireNumber(minDoanhThuRaw, 'minDoanhThu', { min: 0 })
            : 0;

        const topNRaw = searchParams.get('topN');
        const topN = topNRaw
            ? requireNumber(topNRaw, 'topN', { min: 1, max: 100, integer: true })
            : 10;

        const data = await thongKeTopSanPham({ idCuaHang, minDoanhThu, topN });
        return ok(data);
    });
}
