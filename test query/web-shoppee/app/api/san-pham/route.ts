import { connection } from 'next/server';
import { conflict } from '@/lib/api/errors';
import { handle, ok } from '@/lib/api/response';
import {
    optionalId,
    optionalString,
    parsePagination,
    readJson,
    requireEnum,
    requireId,
    requireNumber,
    requireString,
} from '@/lib/api/validate';
import { kiemTraSanPhamTonTai, themSanPham, timKiemSanPham } from '@/lib/queries/san-pham';
import { TRANG_THAI_SAN_PHAM, type TaoSanPhamInput } from '@/types/models';

/**
 * GET /api/san-pham?shopId=SH0000001&tuKhoa=ao&trangThai=Đang bán&page=1&pageSize=10
 * Danh sách sản phẩm của 1 shop (có tìm kiếm, lọc trạng thái, phân trang).
 */
export async function GET(request: Request) {
    return handle(async () => {
        await connection(); // luôn chạy theo từng request, không prerender/không cache lúc build

        const { searchParams } = new URL(request.url);
        const idCuaHang = requireId(searchParams.get('shopId'), 'shopId');
        const tuKhoa = optionalString(searchParams.get('tuKhoa'), 'tuKhoa', { max: 100 });
        const trangThaiRaw = optionalString(searchParams.get('trangThai'), 'trangThai', { max: 50 });
        const { page, pageSize } = parsePagination(searchParams);

        const { items, total } = await timKiemSanPham({
            idCuaHang,
            tuKhoa: tuKhoa ?? undefined,
            trangThai: trangThaiRaw
                ? requireEnum(trangThaiRaw, 'trangThai', TRANG_THAI_SAN_PHAM)
                : undefined,
            page,
            pageSize,
        });

        return ok(items, {
            meta: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
        });
    });
}

/**
 * POST /api/san-pham
 * Body (JSON): Ma_San_pham, Ten_san_pham, Mo_ta_san_pham, Gia_ban_hien_tai,
 *              Trang_thai_san_pham, Ma_Danh_muc, ID_Cua_hang,
 *              [Ma_bien_the], [Mau_sac], [Kich_co], So_luong_ton_kho
 */
export async function POST(request: Request) {
    return handle(async () => {
        const body = await readJson(request);

        const input: TaoSanPhamInput = {
            Ma_San_pham: requireId(body.Ma_San_pham, 'Ma_San_pham'),
            Ten_san_pham: requireString(body.Ten_san_pham, 'Ten_san_pham', { max: 255 }),
            Mo_ta_san_pham: requireString(body.Mo_ta_san_pham, 'Mo_ta_san_pham'),
            Gia_ban_hien_tai: requireNumber(body.Gia_ban_hien_tai, 'Gia_ban_hien_tai', { min: 0.01 }),
            Trang_thai_san_pham: requireEnum(
                body.Trang_thai_san_pham,
                'Trang_thai_san_pham',
                TRANG_THAI_SAN_PHAM
            ),
            Ma_Danh_muc: requireId(body.Ma_Danh_muc, 'Ma_Danh_muc'),
            ID_Cua_hang: requireId(body.ID_Cua_hang, 'ID_Cua_hang'),
            Ma_bien_the: optionalId(body.Ma_bien_the, 'Ma_bien_the') ?? undefined,
            Mau_sac: optionalString(body.Mau_sac, 'Mau_sac', { max: 50 }) ?? undefined,
            Kich_co: optionalString(body.Kich_co, 'Kich_co', { max: 50 }) ?? undefined,
            So_luong_ton_kho: requireNumber(body.So_luong_ton_kho ?? 0, 'So_luong_ton_kho', {
                min: 0,
                integer: true,
            }),
        };

        // Kiểm tra trước để trả 409 cho đúng nghĩa (procedure vẫn check lại lần nữa)
        if (await kiemTraSanPhamTonTai(input.Ma_San_pham)) {
            throw conflict(`Mã sản phẩm ${input.Ma_San_pham} đã tồn tại.`);
        }

        await themSanPham(input);
        return ok({ Ma_San_pham: input.Ma_San_pham }, { status: 201 });
    });
}
