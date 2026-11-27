'use client';

import { useState } from 'react';
import { Alert, App, Modal, Spin } from 'antd';
import { apiFetch } from '@/lib/api/client';
import { dinhDangTien } from '@/lib/format';
import type { SanPhamChiTiet, SanPhamRow } from '@/types/models';

interface DeleteModalProps {
    open: boolean;
    sanPham: SanPhamRow | null;
    chiTiet: SanPhamChiTiet | null;
    loading: boolean;
    onClose: () => void;
    onSaved: () => void;
}

export default function DeleteModal({ open, sanPham, chiTiet, loading, onClose, onSaved }: DeleteModalProps) {
    const { message } = App.useApp();
    const [dangXoa, setDangXoa] = useState(false);

    const maSanPham = chiTiet?.Ma_San_pham ?? sanPham?.Ma_San_pham ?? '';

    const thongTin = [
        { nhan: 'Tên sản phẩm', giaTri: chiTiet?.Ten_san_pham ?? sanPham?.Ten_san_pham ?? '—' },
        { nhan: 'Mã sản phẩm', giaTri: maSanPham || '—' },
        { nhan: 'Danh mục', giaTri: chiTiet?.Ten_danh_muc ?? sanPham?.Ten_danh_muc ?? '—' },
        {
            nhan: 'Giá',
            giaTri:
                chiTiet || sanPham
                    ? dinhDangTien.format((chiTiet ?? sanPham)?.Gia_ban_hien_tai ?? 0)
                    : '—',
        },
        { nhan: 'Tồn kho', giaTri: String(chiTiet?.bienThe.reduce((tong, bt) => tong + bt.So_luong_ton_kho, 0) ?? sanPham?.So_luong_ton_kho ?? '—') },
        { nhan: 'Mô tả', giaTri: chiTiet?.Mo_ta_san_pham ?? '—' },
    ];

    const xoa = async () => {
        if (!maSanPham) return;

        setDangXoa(true);
        try {
            await apiFetch<{ Ma_San_pham: string }>(`/api/san-pham/${encodeURIComponent(maSanPham)}`, {
                method: 'DELETE',
            });
            message.success(`Đã xóa sản phẩm ${maSanPham}.`);
            onSaved();
            onClose();
        } catch (error) {
            message.error(error instanceof Error ? error.message : 'Xóa sản phẩm thất bại.');
        } finally {
            setDangXoa(false);
        }
    };

    return (
        <Modal
            open={open}
            onCancel={onClose}
            onOk={xoa}
            confirmLoading={dangXoa}
            okText="Xóa sản phẩm"
            cancelText="Hủy"
            okButtonProps={{ danger: true, disabled: !maSanPham }}
            width={520}
            centered
            title={
                <div>
                    <div className="modal-title">Xác nhận xóa sản phẩm</div>
                    <div className="modal-subtitle">Sản phẩm đã xóa sẽ không thể khôi phục.</div>
                </div>
            }
        >
            {loading && !chiTiet ? (
                <div style={{ padding: '32px 0', textAlign: 'center' }}>
                    <Spin />
                </div>
            ) : (
                <>
                    <div className="chi-tiet">
                        {thongTin.map((dong) => (
                            <div key={dong.nhan}>
                                <div className="chi-tiet__label">{dong.nhan}</div>
                                <div className="chi-tiet__value">{dong.giaTri}</div>
                            </div>
                        ))}
                    </div>

                    <Alert
                        style={{ marginTop: 16 }}
                        type="warning"
                        showIcon
                        title="Sản phẩm đã phát sinh trong đơn hàng hoặc có đánh giá sẽ không xóa được."
                    />
                </>
            )}
        </Modal>
    );
}
