/** Format tiền/số dùng chung cho client (không import gì phía server). */

export const dinhDangTien = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
});

export const dinhDangSo = new Intl.NumberFormat('vi-VN');
