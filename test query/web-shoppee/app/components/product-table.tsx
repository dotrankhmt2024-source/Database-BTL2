'use client';

import { Space, Table } from 'antd';
import type { TableProps } from 'antd';
import { dinhDangTien } from '@/lib/format';
import type { SanPhamRow, TrangThaiSanPham } from '@/types/models';

/** Dòng hiển thị trên bảng: dữ liệu sản phẩm + doanh thu (chỉ có khi sắp xếp theo top doanh thu). */
export type SanPhamRowView = SanPhamRow & { DoanhThu: number | null };

export const MAU_TRANG_THAI: Record<TrangThaiSanPham, string> = {
    'Đang bán': '#16a34a',
    'Hết hàng': '#ea580c',
    'Đã ẩn': '#9ca3af',
    'Tạm ngưng bán': '#d97706',
    'Đang chờ duyệt': '#2563eb',
    'Bị khóa': '#dc2626',
};

interface ProductTableProps {
    rows: SanPhamRowView[];
    loading: boolean;
    hienDoanhThu: boolean;
    onEdit: (row: SanPhamRow) => void;
    onDelete: (row: SanPhamRow) => void;
}

export default function ProductTable({ rows, loading, hienDoanhThu, onEdit, onDelete }: ProductTableProps) {
    const columns: NonNullable<TableProps<SanPhamRowView>['columns']> = [
        { title: 'ID', dataIndex: 'Ma_San_pham', key: 'Ma_San_pham', width: 120 },
        { title: 'Tên sản phẩm', dataIndex: 'Ten_san_pham', key: 'Ten_san_pham', width: 220 },
        { title: 'Danh mục', dataIndex: 'Ten_danh_muc', key: 'Ten_danh_muc', width: 150 },
        {
            title: 'Đơn giá',
            dataIndex: 'Gia_ban_hien_tai',
            key: 'Gia_ban_hien_tai',
            width: 140,
            align: 'right',
            render: (gia: number) => (
                <span style={{ color: '#ee4d2d', fontWeight: 600 }}>{dinhDangTien.format(gia)}</span>
            ),
        },
    ];

    if (hienDoanhThu) {
        columns.push({
            title: 'Doanh thu',
            dataIndex: 'DoanhThu',
            key: 'DoanhThu',
            width: 150,
            align: 'right',
            render: (doanhThu: number | null) =>
                doanhThu === null ? (
                    <span style={{ color: '#9ca3af' }}>—</span>
                ) : (
                    <span style={{ fontWeight: 600 }}>{dinhDangTien.format(doanhThu)}</span>
                ),
        });
    }

    columns.push(
        {
            title: 'Số lượng',
            dataIndex: 'So_luong_ton_kho',
            key: 'So_luong_ton_kho',
            width: 110,
            align: 'right',
        },
        {
            title: 'Trạng thái',
            dataIndex: 'Trang_thai_san_pham',
            key: 'Trang_thai_san_pham',
            width: 150,
            render: (trangThai: TrangThaiSanPham) => (
                <span style={{ color: MAU_TRANG_THAI[trangThai] ?? '#6b7280', fontWeight: 500 }}>
                    {trangThai}
                </span>
            ),
        },
        {
            title: 'Thao tác',
            key: 'thaoTac',
            width: 130,
            render: (_, record) => (
                <Space size="middle">
                    <a onClick={() => onEdit(record)}>Sửa</a>
                    <a onClick={() => onDelete(record)} style={{ color: '#dc2626' }}>
                        Xóa
                    </a>
                </Space>
            ),
        }
    );

    return (
        <div className="card">
            <Table<SanPhamRowView>
                rowKey="Ma_San_pham"
                columns={columns}
                dataSource={rows}
                loading={loading}
                locale={{ emptyText: 'Chưa có sản phẩm nào' }}
                scroll={{ x: 900 }}
                pagination={{
                    placement: ['bottomCenter'],
                    pageSize: 10,
                    showSizeChanger: false,
                }}
            />
        </div>
    );
}
