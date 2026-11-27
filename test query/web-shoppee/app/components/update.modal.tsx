'use client';

import { useState } from 'react';
import { Alert, App, Form, Input, InputNumber, Modal, Select, Spin } from 'antd';
import { Check } from 'lucide-react';
import { apiFetch } from '@/lib/api/client';
import {
    TRANG_THAI_SAN_PHAM,
    type DanhMuc,
    type SanPhamChiTiet,
    type TrangThaiSanPham,
} from '@/types/models';

interface FormValues {
    Ten_san_pham: string;
    Ma_San_pham: string;
    Ma_Danh_muc: string;
    Gia_ban_hien_tai: number;
    So_luong_ton_kho: number;
    Mo_ta_san_pham: string;
    Trang_thai_san_pham: TrangThaiSanPham;
}

interface UpdateModalProps {
    open: boolean;
    chiTiet: SanPhamChiTiet | null;
    loading: boolean;
    danhMucs: DanhMuc[];
    onClose: () => void;
    onSaved: () => void;
}

export default function UpdateModal({
    open,
    chiTiet,
    loading,
    danhMucs,
    onClose,
    onSaved,
}: UpdateModalProps) {
    const { message } = App.useApp();
    const [form] = Form.useForm<FormValues>();
    const [dangLuu, setDangLuu] = useState(false);

    // null = chưa sửa field nào -> lấy theo dữ liệu sản phẩm
    const [giaNhap, setGiaNhap] = useState<number | null>(null);
    const [tonKhoNhap, setTonKhoNhap] = useState<number | null>(null);

    const tongTonKho = chiTiet?.bienThe.reduce((tong, bienThe) => tong + bienThe.So_luong_ton_kho, 0) ?? 0;
    const gia = giaNhap ?? chiTiet?.Gia_ban_hien_tai ?? 0;
    const tonKho = tonKhoNhap ?? tongTonKho;
    const duLieuHopLe = gia > 0 && tonKho >= 0;

    const dongModal = () => {
        setGiaNhap(null);
        setTonKhoNhap(null);
        onClose();
    };

    const luu = async () => {
        if (!chiTiet) return;

        try {
            const values = await form.validateFields();
            setDangLuu(true);

            await apiFetch<SanPhamChiTiet>(`/api/san-pham/${encodeURIComponent(chiTiet.Ma_San_pham)}`, {
                method: 'PATCH',
                body: JSON.stringify({
                    Ten_san_pham: values.Ten_san_pham,
                    Mo_ta_san_pham: values.Mo_ta_san_pham,
                    Gia_ban_hien_tai: values.Gia_ban_hien_tai,
                    Trang_thai_san_pham: values.Trang_thai_san_pham,
                    Ma_Danh_muc: values.Ma_Danh_muc,
                }),
            });

            message.success(`Đã cập nhật sản phẩm ${chiTiet.Ma_San_pham}.`);
            onSaved();
            dongModal();
        } catch (error) {
            if (error && typeof error === 'object' && 'errorFields' in error) {
                message.warning('Vui lòng kiểm tra lại các trường còn thiếu hoặc sai.');
            } else {
                message.error(error instanceof Error ? error.message : 'Cập nhật sản phẩm thất bại.');
            }
        } finally {
            setDangLuu(false);
        }
    };

    return (
        <Modal
            open={open}
            onCancel={dongModal}
            onOk={luu}
            confirmLoading={dangLuu}
            okText="Lưu thông tin"
            cancelText="Hủy"
            okButtonProps={{ disabled: !chiTiet }}
            width={560}
            centered
            title={
                <div>
                    <div className="modal-title">Chỉnh sửa thông tin sản phẩm</div>
                    <div className="modal-subtitle">Cập nhật thông tin sản phẩm đang chọn.</div>
                </div>
            }
        >
            {loading && !chiTiet ? (
                <div style={{ padding: '32px 0', textAlign: 'center' }}>
                    <Spin />
                </div>
            ) : !chiTiet ? (
                <Alert type="error" showIcon title="Không tải được thông tin sản phẩm." />
            ) : (
                <>
                    <Form
                        form={form}
                        layout="vertical"
                        requiredMark={false}
                        initialValues={{
                            Ten_san_pham: chiTiet.Ten_san_pham,
                            Ma_San_pham: chiTiet.Ma_San_pham,
                            Ma_Danh_muc: chiTiet.Ma_Danh_muc,
                            Gia_ban_hien_tai: chiTiet.Gia_ban_hien_tai,
                            So_luong_ton_kho: tongTonKho,
                            Mo_ta_san_pham: chiTiet.Mo_ta_san_pham,
                            Trang_thai_san_pham: chiTiet.Trang_thai_san_pham,
                        }}
                        onValuesChange={(_, all) => {
                            setGiaNhap(Number(all.Gia_ban_hien_tai ?? 0));
                            setTonKhoNhap(Number(all.So_luong_ton_kho ?? 0));
                        }}
                    >
                        <Form.Item
                            name="Ten_san_pham"
                            label="Tên sản phẩm"
                            rules={[
                                { required: true, message: 'Nhập tên sản phẩm.' },
                                { max: 255, message: 'Tối đa 255 ký tự.' },
                            ]}
                        >
                            <Input />
                        </Form.Item>

                        <Form.Item name="Ma_San_pham" label="Mã sản phẩm">
                            <Input disabled />
                        </Form.Item>

                        <Form.Item
                            name="Ma_Danh_muc"
                            label="Danh mục"
                            rules={[{ required: true, message: 'Chọn danh mục.' }]}
                        >
                            <Select
                                placeholder="Chọn danh mục"
                                options={danhMucs.map((danhMuc) => ({
                                    value: danhMuc.Ma_Danh_muc,
                                    label: danhMuc.Ten_danh_muc,
                                }))}
                            />
                        </Form.Item>

                        <Form.Item
                            name="Gia_ban_hien_tai"
                            label="Giá (đ)"
                            rules={[{ required: true, message: 'Nhập giá bán.' }]}
                        >
                            <InputNumber style={{ width: '100%' }} min={0} step={1000} />
                        </Form.Item>

                        <Form.Item
                            name="So_luong_ton_kho"
                            label="Tồn kho"
                            extra="Tồn kho quản lý theo từng biến thể — chưa hỗ trợ sửa ở màn này."
                        >
                            <InputNumber style={{ width: '100%' }} disabled />
                        </Form.Item>

                        <Form.Item
                            name="Mo_ta_san_pham"
                            label="Mô tả"
                            rules={[{ required: true, message: 'Nhập mô tả.' }]}
                        >
                            <Input.TextArea rows={3} />
                        </Form.Item>

                        <Form.Item
                            name="Trang_thai_san_pham"
                            label="Trạng thái"
                            rules={[{ required: true, message: 'Chọn trạng thái.' }]}
                        >
                            <Select
                                options={TRANG_THAI_SAN_PHAM.map((trangThai) => ({
                                    value: trangThai,
                                    label: trangThai,
                                }))}
                            />
                        </Form.Item>
                    </Form>

                    {duLieuHopLe ? (
                        <div className="modal-hint modal-hint--ok">
                            <Check size={14} />
                            Dữ liệu hợp lệ. Giá phải &gt; 0 và tồn kho không âm.
                        </div>
                    ) : (
                        <div className="modal-hint modal-hint--warn">
                            Giá phải &gt; 0 và tồn kho không âm thì mới lưu được.
                        </div>
                    )}
                </>
            )}
        </Modal>
    );
}
