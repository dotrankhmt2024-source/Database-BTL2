import { connection } from 'next/server';
import { notFound } from '@/lib/api/errors';
import { handle, ok } from '@/lib/api/response';
import {
    readJson,
    requireEnum,
    requireId,
    requireNumber,
    requireString,
} from '@/lib/api/validate';
import {
    kiemTraSanPhamTonTai,
    layChiTietSanPham,
    suaSanPham,
    xoaSanPham,
} from '@/lib/queries/san-pham';
import { TRANG_THAI_SAN_PHAM } from '@/types/models';

type RouteParams = { params: Promise<{ maSanPham: string }> };

/** GET /api/san-pham/SP0000001 — chi tiết sản phẩm + biến thể. */
export async function GET(_request: Request, { params }: RouteParams) {
    return handle(async () => {
        await connection();
        const maSanPham = requireId((await params).maSanPham, 'maSanPham');

        const chiTiet = await layChiTietSanPham(maSanPham);
        if (!chiTiet) throw notFound(`Không tìm thấy sản phẩm ${maSanPham}.`);

        return ok(chiTiet);
    });
}

/**
 * PATCH /api/san-pham/SP0000001
 * Body: chỉ cần gửi field muốn sửa (Ten_san_pham, Mo_ta_san_pham,
 *       Gia_ban_hien_tai, Trang_thai_san_pham, Ma_Danh_muc).
 */
export async function PATCH(request: Request, { params }: RouteParams) {
    return handle(async () => {
        const maSanPham = requireId((await params).maSanPham, 'maSanPham');

        const hienTai = await layChiTietSanPham(maSanPham);
        if (!hienTai) throw notFound(`Không tìm thấy sản phẩm ${maSanPham}.`);

        const body = await readJson(request);

        // Procedure sp_SuaSanPham yêu cầu đủ 6 tham số -> field nào không gửi thì giữ nguyên
        await suaSanPham({
            Ma_San_pham: maSanPham,
            Ten_san_pham:
                body.Ten_san_pham == null
                    ? hienTai.Ten_san_pham
                    : requireString(body.Ten_san_pham, 'Ten_san_pham', { max: 255 }),
            Mo_ta_san_pham:
                body.Mo_ta_san_pham == null
                    ? hienTai.Mo_ta_san_pham
                    : requireString(body.Mo_ta_san_pham, 'Mo_ta_san_pham'),
            Gia_ban_hien_tai:
                body.Gia_ban_hien_tai == null
                    ? hienTai.Gia_ban_hien_tai
                    : requireNumber(body.Gia_ban_hien_tai, 'Gia_ban_hien_tai', { min: 0.01 }),
            Trang_thai_san_pham:
                body.Trang_thai_san_pham == null
                    ? hienTai.Trang_thai_san_pham
                    : requireEnum(body.Trang_thai_san_pham, 'Trang_thai_san_pham', TRANG_THAI_SAN_PHAM),
            Ma_Danh_muc:
                body.Ma_Danh_muc == null
                    ? hienTai.Ma_Danh_muc
                    : requireId(body.Ma_Danh_muc, 'Ma_Danh_muc'),
        });

        // Trả lại dữ liệu mới nhất để frontend cập nhật bảng mà không cần gọi thêm API
        const sauKhiSua = await layChiTietSanPham(maSanPham);
        if (!sauKhiSua) throw notFound(`Không tìm thấy sản phẩm ${maSanPham}.`);

        return ok(sauKhiSua);
    });
}

/** DELETE /api/san-pham/SP0000001 — lỗi nghiệp vụ (đã có đơn hàng/đánh giá) trả 400 kèm message. */
export async function DELETE(_request: Request, { params }: RouteParams) {
    return handle(async () => {
        const maSanPham = requireId((await params).maSanPham, 'maSanPham');

        if (!(await kiemTraSanPhamTonTai(maSanPham))) {
            throw notFound(`Không tìm thấy sản phẩm ${maSanPham}.`);
        }

        await xoaSanPham(maSanPham);
        return ok({ Ma_San_pham: maSanPham });
    });
}
