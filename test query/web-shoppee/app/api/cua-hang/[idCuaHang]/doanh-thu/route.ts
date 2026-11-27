import { connection } from 'next/server';
import { notFound, validationError } from '@/lib/api/errors';
import { handle, ok } from '@/lib/api/response';
import { requireDate, requireId } from '@/lib/api/validate';
import { layCuaHang, tinhDoanhThuCuaShop } from '@/lib/queries/cua-hang';

type RouteParams = { params: Promise<{ idCuaHang: string }> };

/**
 * GET /api/cua-hang/SH0000001/doanh-thu?tuNgay=2026-01-01&denNgay=2026-03-31
 * Trả doanh thu (VNĐ) của shop trong khoảng ngày.
 */
export async function GET(request: Request, { params }: RouteParams) {
    return handle(async () => {
        await connection();

        const idCuaHang = requireId((await params).idCuaHang, 'idCuaHang');
        const { searchParams } = new URL(request.url);
        const tuNgay = requireDate(searchParams.get('tuNgay'), 'tuNgay');
        const denNgay = requireDate(searchParams.get('denNgay'), 'denNgay');

        if (tuNgay > denNgay) {
            throw validationError('tuNgay phải trước hoặc bằng denNgay.');
        }

        if (!(await layCuaHang(idCuaHang))) {
            throw notFound(`Không tìm thấy cửa hàng ${idCuaHang}.`);
        }

        const doanhThu = await tinhDoanhThuCuaShop({ idCuaHang, tuNgay, denNgay });

        return ok({ ID_Cua_hang: idCuaHang, tuNgay, denNgay, DoanhThu: doanhThu });
    });
}
