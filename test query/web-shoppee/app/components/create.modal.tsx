'use client';

import { useState } from 'react';
import { App, Col, Form, Input, InputNumber, Modal, Row, Select } from 'antd';
import { Check } from 'lucide-react';
import { apiFetch } from '@/lib/api/client';
import { TRANG_THAI_SAN_PHAM, type DanhMuc, type TrangThaiSanPham } from '@/types/models';

interface FormValues {
    Ten_san_pham: string;
    Ma_San_pham: string;
    Ma_Danh_muc: string;
    Gia_ban_hien_tai: number;
    So_luong_ton_kho: number;
    Mo_ta_san_pham: string;
    Trang_thai_san_pham: TrangThaiSanPham;
    /** 3 field biến thể: bỏ trống cả 3 thì procedure tự tạo biến thể mặc định. */
    Ma_bien_the?: string;
    Mau_sac?: string;
    Kich_co?: string;
}

interface CreateModalProps {
    open: boolean;
    shopId: string;
    danhMucs: DanhMuc[];
    onClose: () => void;
    onSaved: () => void;
}

const TRUONG_BIEN_THE = ['Ma_bien_the', 'Mau_sac', 'Kich_co'] as const;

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

    /**
     * sp_ThemSanPham chỉ nhận biến thể "trọn bộ": hoặc bỏ trống cả 3 ô (procedure
     * tự tạo B_DEFAULT), hoặc phải nhập đủ cả 3. Nếu chỉ nhập màu/kích cỡ mà bỏ
     * trống mã biến thể, procedure sẽ ghi đè màu/kích cỡ thành "Mac dinh" mà không
     * báo lỗi -> chặn ngay ở client.
     */
    const kiemTraNhomBienThe = (): boolean => {
        const giaTri = TRUONG_BIEN_THE.map((truong) => String(form.getFieldValue(truong) ?? '').trim());
        const soODaNhap = giaTri.filter((motO) => motO !== '').length;

        if (soODaNhap === 0 || soODaNhap === 3) return true;

        const thongBao = 'Điền đủ Mã biến thể, Màu sắc và Kích cỡ, hoặc để trống cả ba.';
        const truongTrongDauTien = TRUONG_BIEN_THE[giaTri.findIndex((motO) => motO === '')];

        form.setFields([{ name: truongTrongDauTien, errors: [thongBao] }]);
        message.warning(thongBao);
        return false;
    };

    const luu = async () => {
        if (!kiemTraNhomBienThe()) return;

        try {
            const values = await form.validateFields();
            setDangLuu(true);

            await apiFetch<{ Ma_San_pham: string }>('/api/san-pham', {
                method: 'POST',
                body: JSON.stringify({
                    ...values,
                    ID_Cua_hang: shopId,
                    // Bỏ trống thì không gửi lên -> procedure tự tạo biến thể mặc định
                    Ma_bien_the: values.Ma_bien_the?.trim() || undefined,
                    Mau_sac: values.Mau_sac?.trim() || undefined,
                    Kich_co: values.Kich_co?.trim() || undefined,
                }),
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
            width={620}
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

                <div className="form-section">Biến thể đầu tiên (không bắt buộc)</div>

                <Row gutter={12}>
                    <Col span={8}>
                        <Form.Item
                            name="Ma_bien_the"
                            label="Mã biến thể"
                            rules={[{ max: 9, message: 'Tối đa 9 ký tự.' }]}
                        >
                            <Input placeholder="VD: BT0000007" />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item name="Mau_sac" label="Màu sắc" rules={[{ max: 50, message: 'Tối đa 50 ký tự.' }]}>
                            <Input placeholder="VD: Đen" />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item name="Kich_co" label="Kích cỡ" rules={[{ max: 50, message: 'Tối đa 50 ký tự.' }]}>
                            <Input placeholder="VD: M" />
                        </Form.Item>
                    </Col>
                </Row>

                <div className="modal-hint" style={{ color: '#6b7280' }}>
                    Để trống cả 3 ô trên nếu sản phẩm chỉ có một biến thể mặc định.
                </div>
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
