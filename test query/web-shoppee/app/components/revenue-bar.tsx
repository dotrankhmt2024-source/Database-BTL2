'use client';

import { useState } from 'react';
import { App, Button, DatePicker } from 'antd';
import type { Dayjs } from 'dayjs';
import { apiFetch, buildQuery } from '@/lib/api/client';
import { dinhDangTien } from '@/lib/format';

const { RangePicker } = DatePicker;

/** Chọn khoảng ngày bằng RangePicker rồi gọi API tính doanh thu của shop. */
export default function RevenueBar({ shopId }: { shopId: string }) {
    const { message } = App.useApp();
    const [khoangNgay, setKhoangNgay] = useState<[Dayjs, Dayjs] | null>(null);
    const [doanhThu, setDoanhThu] = useState<number | null>(null);
    const [dangTinh, setDangTinh] = useState(false);

    const tinhDoanhThu = async () => {
        if (!khoangNgay) {
            message.warning('Chọn khoảng ngày trước khi tính doanh thu.');
            return;
        }

        setDangTinh(true);
        try {
            const { data } = await apiFetch<{ DoanhThu: number }>(
                `/api/cua-hang/${shopId}/doanh-thu${buildQuery({
                    tuNgay: khoangNgay[0].format('YYYY-MM-DD'),
                    denNgay: khoangNgay[1].format('YYYY-MM-DD'),
                })}`
            );
            setDoanhThu(data.DoanhThu);
            message.success(`Doanh thu: ${dinhDangTien.format(data.DoanhThu)}`);
        } catch (error) {
            setDoanhThu(null);
            message.error(error instanceof Error ? error.message : 'Không tính được doanh thu.');
        } finally {
            setDangTinh(false);
        }
    };

    return (
        <div className="card revenue-bar">
            <div className="field">
                <span className="field__label">Từ ngày - Đến ngày</span>
                <RangePicker
                    variant="borderless"
                    format="DD/MM/YYYY"
                    placeholder={['Từ ngày', 'Đến ngày']}
                    value={khoangNgay}
                    onChange={(dates) => {
                        if (dates && dates[0] && dates[1]) setKhoangNgay([dates[0], dates[1]]);
                        else setKhoangNgay(null);
                    }}
                    style={{ width: 250 }}
                />
            </div>

            <div className="field field--revenue">
                <span className="field__label">Doanh thu</span>
                <span className="field__value">
                    {doanhThu === null ? '—' : dinhDangTien.format(doanhThu)}
                </span>
            </div>

            <Button
                className="revenue-bar__btn"
                type="primary"
                size="large"
                loading={dangTinh}
                onClick={tinhDoanhThu}
            >
                Tính doanh thu Shop
            </Button>
        </div>
    );
}
