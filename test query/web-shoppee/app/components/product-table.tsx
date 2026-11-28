'use client';

import { Space, Table } from 'antd';
import type { TableProps } from 'antd';
import { dinhDangTien } from '@/lib/format';
import type { SanPhamRow, TopSanPham, TrangThaiSanPham } from '@/types/models';

const MAU_TRANG_THAI: Record<TrangThaiSanPham, string> = {
    'Đang bán': '#16a34a',
    'Hết hàng': '#ea580c',
    'Đã ẩn': '#9ca3af',
    'Tạm ngưng bán': '#d97706',
    'Đang chờ duyệt': '#2563eb',
    'Bị khóa': '#dc2626',
};

interface ProductTableProps {
    /** 'default' = danh sách sản phẩm; 'top' = bảng thống kê top doanh thu. */
    cheDo: 'default' | 'top';
    rows: SanPhamRow[];
    topRows: TopSanPham[];
    loading: boolean;
    onEdit: (row: SanPhamRow) => void;
    onDelete: (row: SanPhamRow) => void;
}

export default function ProductTable({
    cheDo,
    rows,
    topRows,
    loading,
    onEdit,
    onDelete,
}: ProductTableProps) {
    const cotSanPham: NonNullable<TableProps<SanPhamRow>['columns']> = [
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
        },
    ];

    const cotTopDoanhThu: NonNullable<TableProps<TopSanPham>['columns']> = [
        { title: 'ID', dataIndex: 'Ma_San_pham', key: 'Ma_San_pham', width: 120 },
        { title: 'Tên sản phẩm', dataIndex: 'Ten_san_pham', key: 'Ten_san_pham', width: 240 },
        {
            title: 'Số đơn hàng',
            dataIndex: 'So_don_hang',
            key: 'So_don_hang',
            width: 130,
            align: 'right',
        },
        {
            title: 'Số lượng bán',
            dataIndex: 'Tong_so_luong_ban',
            key: 'Tong_so_luong_ban',
            width: 140,
            align: 'right',
        },
        {
            title: 'Đơn giá trung bình',
            dataIndex: 'Don_gia_trung_binh',
            key: 'Don_gia_trung_binh',
            width: 170,
            align: 'right',
            render: (gia: number) => dinhDangTien.format(gia),
        },
        {
            title: 'Tổng doanh thu',
            dataIndex: 'Tong_doanh_thu',
            key: 'Tong_doanh_thu',
            width: 170,
            align: 'right',
            render: (doanhThu: number) => (
                <span style={{ color: '#ee4d2d', fontWeight: 600 }}>{dinhDangTien.format(doanhThu)}</span>
            ),
        },
    ];

    return (
        <div className="card">
            {cheDo === 'top' ? (
                <Table<TopSanPham>
                    rowKey="Ma_San_pham"
                    columns={cotTopDoanhThu}
                    dataSource={topRows}
                    loading={loading}
                    locale={{ emptyText: 'Không có sản phẩm nào đạt mức doanh thu này' }}
                    scroll={{ x: 900 }}
                    pagination={{ placement: ['bottomCenter'], pageSize: 10, showSizeChanger: false }}
                />
            ) : (
                <Table<SanPhamRow>
                    rowKey="Ma_San_pham"
                    columns={cotSanPham}
                    dataSource={rows}
                    loading={loading}
                    locale={{ emptyText: 'Chưa có sản phẩm nào' }}
                    scroll={{ x: 900 }}
                    pagination={{ placement: ['bottomCenter'], pageSize: 10, showSizeChanger: false }}
                />
            )}
        </div>
    );
}
