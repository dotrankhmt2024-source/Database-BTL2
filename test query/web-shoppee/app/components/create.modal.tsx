'use client';

import { useState } from 'react';
import { App, Form, Input, InputNumber, Modal, Select } from 'antd';
import { Check } from 'lucide-react';
import { apiFetch } from '@/lib/api/client';
import { TRANG_THAI_SAN_PHAM, type DanhMuc, type TrangThaiSanPham, type BienThe } from '@/types/models';

interface FormValues {
    Ten_san_pham: string;
    Ma_San_pham: string;
    Ma_Danh_muc: string;
    Gia_ban_hien_tai: number;
    So_luong_ton_kho: number;
    Mo_ta_san_pham: string;
    Trang_thai_san_pham: TrangThaiSanPham;
}

interface CreateModalProps {
    open: boolean;
    shopId: string;
    danhMucs: DanhMuc[];
    onClose: () => void;
    onSaved: () => void;
}

export default function CreateModal({ open, shopId, danhMucs, onClose, onSaved }: CreateModalProps) {
    const { message } = App.useApp();
    const [form] = Form.useForm<FormValues>();
    const [dangLuu, setDangLuu] = useState(false);

    // null = người dùng chưa sửa field -> dùng giá trị mặc định của form
    const [giaNhap, setGiaNhap] = useState<number | null>(null);
    const [tonKhoNhap, setTonKhoNhap] = useState<number | null>(null);

    const gia = giaNhap ?? 0;
    const tonKho = tonKhoNhap ?? 0;
    const duLieuHopLe = gia > 0 && tonKho >= 0;

    const dongModal = () => {
        form.resetFields(); // lần mở sau bắt đầu từ form trắng
        setGiaNhap(null);
        setTonKhoNhap(null);
        onClose();
    };

    const luu = async () => {
        try {
            const values = await form.validateFields();
            setDangLuu(true);

            await apiFetch<{ Ma_San_pham: string }>('/api/san-pham', {
                method: 'POST',
                body: JSON.stringify({ ...values, ID_Cua_hang: shopId }),
            });

            message.success(`Đã thêm sản phẩm ${values.Ma_San_pham}.`);
            onSaved();
            dongModal();
        } catch (error) {
            if (error && typeof error === 'object' && 'errorFields' in error) {
                message.warning('Vui lòng kiểm tra lại các trường còn thiếu hoặc sai.');
            } else {
                message.error(error instanceof Error ? error.message : 'Thêm sản phẩm thất bại.');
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
            okText="Lưu sản phẩm"
            cancelText="Hủy"
            width={560}
            centered
            title={
                <div>
                    <div className="modal-title">Thêm sản phẩm</div>
                    <div className="modal-subtitle">Nhập thông tin để thêm sản phẩm mới vào hệ thống.</div>
                </div>
            }
        >
            <Form
                form={form}
                layout="vertical"
                requiredMark={false}
                initialValues={{ So_luong_ton_kho: 0, Trang_thai_san_pham: 'Đang bán' }}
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
                    <Input placeholder="VD: Tai nghe Bluetooth Pro" />
                </Form.Item>

                <Form.Item
                    name="Ma_San_pham"
                    label="Mã sản phẩm"
                    rules={[
                        { required: true, message: 'Nhập mã sản phẩm.' },
                        { max: 9, message: 'Mã sản phẩm tối đa 9 ký tự.' },
                    ]}
                >
                    <Input placeholder="VD: P006" />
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
                    <InputNumber style={{ width: '100%' }} min={0} step={1000} placeholder="VD: 399000" />
                </Form.Item>

                <Form.Item name="So_luong_ton_kho" label="Tồn kho">
                    <InputNumber style={{ width: '100%' }} min={0} precision={0} placeholder="VD: 128" />
                </Form.Item>

                <Form.Item name="Mo_ta_san_pham" label="Mô tả" rules={[{ required: true, message: 'Nhập mô tả.' }]}>
                    <Input.TextArea rows={3} placeholder="VD: Tai nghe chống ồn, pin 40 giờ" />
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
        </Modal>
    );
}
