import type { RowDataPacket } from 'mysql2';
import { queryRows } from '@/lib/db';
import type { DanhMuc } from '@/types/models';

/** Toàn bộ danh mục (dùng cho select trong modal thêm/sửa sản phẩm). */
export async function layDanhSachDanhMuc(): Promise<DanhMuc[]> {
    return queryRows<DanhMuc>(
        `SELECT Ma_Danh_muc, Ten_danh_muc, Ma_Danh_muc_Cha
         FROM Danh_muc
         ORDER BY Ten_danh_muc`
    );
}

export async function kiemTraDanhMucTonTai(maDanhMuc: string): Promise<boolean> {
    const rows = await queryRows<RowDataPacket>(
        'SELECT 1 AS tonTai FROM Danh_muc WHERE Ma_Danh_muc = ?',
        [maDanhMuc]
    );
    return rows.length > 0;
}
