/**
 * Chuẩn hoá chuỗi tiếng Việt để tìm kiếm không dấu.
 * Dùng chung cho cả server (lọc danh sách sản phẩm) và client (lọc bảng top doanh thu).
 *
 *   "Áo Thun" -> "ao thun"
 */
export function chuanHoaTimKiem(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim();
}
