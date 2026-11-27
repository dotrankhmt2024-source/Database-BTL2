import { connection } from 'next/server';
import { handle, ok } from '@/lib/api/response';
import { layDanhSachDanhMuc } from '@/lib/queries/danh-muc';

/** GET /api/danh-muc — danh sách danh mục để đổ vào select của modal. */
export async function GET() {
    return handle(async () => {
        await connection();
        return ok(await layDanhSachDanhMuc());
    });
}
