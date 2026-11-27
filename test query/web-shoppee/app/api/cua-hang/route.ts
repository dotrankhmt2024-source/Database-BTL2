import { connection } from 'next/server';
import { handle, ok } from '@/lib/api/response';
import { layDanhSachCuaHang } from '@/lib/queries/cua-hang';

/** GET /api/cua-hang — danh sách shop (dùng cho dropdown chọn shop khi demo). */
export async function GET() {
    return handle(async () => {
        await connection();
        return ok(await layDanhSachCuaHang());
    });
}
