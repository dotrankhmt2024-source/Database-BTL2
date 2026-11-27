import 'server-only';
import mysql, { type Pool } from 'mysql2/promise';
import type { RowDataPacket } from 'mysql2';

/** Kiểu giá trị được phép truyền vào placeholder `?` của câu SQL. */
export type SqlParam = string | number | boolean | null | Date;

const globalForDb = globalThis as unknown as { _pool?: Pool };

function env(name: string, fallback?: string): string {
    const value = process.env[name] ?? fallback;
    if (!value) {
        throw new Error(
            `Thiếu biến môi trường ${name}. Tạo file .env.local ở thư mục gốc dự án rồi restart lại "npm run dev".`
        );
    }
    return value;
}

/**
 * Pool được tạo LAZY ở lần query đầu tiên (không phải lúc import module):
 *  - `next build` không cần kết nối MySQL thì vẫn build được.
 *  - Dev hot-reload tạo lại module nhưng pool vẫn dùng lại qua globalThis,
 *    tránh mỗi lần sửa code là một pool mới (hết connection của MySQL).
 */
export function getPool(): Pool {
    if (!globalForDb._pool) {
        globalForDb._pool = mysql.createPool({
            host: env('DB_HOST', '127.0.0.1'),
            port: Number(env('DB_PORT', '3306')),
            user: env('DB_USER', 'root'),
            password: env('DB_PASSWORD', ''),
            database: env('DB_NAME', 'shop'),
            charset: 'utf8mb4',        // bắt buộc: tiếng Việt có dấu
            dateStrings: true,         // DATETIME trả về chuỗi, không bị lệch múi giờ
            decimalNumbers: true,      // DECIMAL thành number (tiền)
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
            connectTimeout: 5000,
        });
    }
    return globalForDb._pool;
}

/** Chạy câu SELECT bình thường, trả về mảng row. */
export async function queryRows<T = RowDataPacket>(sql: string, params: SqlParam[] = []): Promise<T[]> {
    const [rows] = await getPool().query(sql, params);
    return (Array.isArray(rows) ? rows : []) as unknown as T[];
}

/**
 * Chạy stored procedure (`CALL ...`).
 *
 * LƯU Ý QUAN TRỌNG: với `CALL`, mysql2 trả về MẢNG CÁC RESULT SET chứ không phải
 * mảng row, dạng: [[row1, row2, ...], OkPacket]. Nếu trả thẳng ra JSON thì
 * frontend sẽ nhận mảng lồng và bảng bị trống -> luôn bóc result set đầu tiên.
 *
 * Nếu procedure không có SELECT nào (INSERT/UPDATE/DELETE) thì hàm trả về [] —
 * kết quả ghi chỉ cần "không throw" là thành công.
 */
export async function callProcedure<T = RowDataPacket>(sql: string, params: SqlParam[] = []): Promise<T[]> {
    const [resultSets] = await getPool().query(sql, params);
    const sets: unknown[] = Array.isArray(resultSets) ? resultSets : [];
    if (sets.length === 0) return [];
    const first = sets[0];
    if (Array.isArray(first)) return first as T[];
    return sets as T[];
}

/** Kiểm tra kết nối MySQL (dùng cho GET /api/health). */
export async function pingDatabase(): Promise<{ database: string; serverVersion: string }> {
    const [row] = await queryRows<RowDataPacket>('SELECT DATABASE() AS db, VERSION() AS version');
    return {
        database: String(row?.db ?? ''),
        serverVersion: String(row?.version ?? ''),
    };
}
