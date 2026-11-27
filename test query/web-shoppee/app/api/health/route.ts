import { connection } from 'next/server';
import { handle, ok } from '@/lib/api/response';
import { pingDatabase } from '@/lib/db';

/**
 * GET /api/health — kiểm tra nhanh kết nối MySQL.
 * Mở http://localhost:3000/api/health trên browser: nếu lỗi thì .env.local/MySQL có vấn đề.
 */
export async function GET() {
    return handle(async () => {
        await connection();
        const info = await pingDatabase();
        return ok({ status: 'up', ...info });
    });
}
