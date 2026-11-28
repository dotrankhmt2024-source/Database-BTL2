'use client';

import { Button, Input, InputNumber } from 'antd';
import { Filter, Plus, Search, X } from 'lucide-react';

interface ProductToolbarProps {
    tuKhoa: string;
    onTuKhoaChange: (value: string) => void;

    /** Đang hiển thị bảng top doanh thu (đã bấm Lọc) hay danh sách sản phẩm. */
    dangLocTop: boolean;
    minDoanhThu: number;
    topN: number;
    onMinDoanhThuChange: (value: number) => void;
    onTopNChange: (value: number) => void;
    /** Bấm nút "Lọc" hoặc Enter trong ô Min/Top N. */
    onLoc: () => void;
    onBoLoc: () => void;

    onCreate: () => void;
}

export default function ProductToolbar({
    tuKhoa,
    onTuKhoaChange,
    dangLocTop,
    minDoanhThu,
    topN,
    onMinDoanhThuChange,
    onTopNChange,
    onLoc,
    onBoLoc,
    onCreate,
}: ProductToolbarProps) {
    return (
        <div className="card toolbar">
            <div className="toolbar__group">
                <Input
                    className="toolbar__search"
                    size="large"
                    allowClear
                    prefix={<Search size={16} />}
                    placeholder="Tìm theo tên hoặc mã sản phẩm..."
                    value={tuKhoa}
                    onChange={(event) => onTuKhoaChange(event.target.value)}
                />

                <label className="toolbar__field">
                    <span className="toolbar__label">Min doanh thu (đ)</span>
                    <InputNumber
                        className="toolbar__number"
                        size="large"
                        min={0}
                        step={1000}
                        value={minDoanhThu}
                        onChange={(value) => onMinDoanhThuChange(Number(value ?? 0))}
                        onPressEnter={onLoc}
                        placeholder="0"
                    />
                </label>

                <label className="toolbar__field">
                    <span className="toolbar__label">Top N (1–100)</span>
                    <InputNumber
                        className="toolbar__number toolbar__number--small"
                        size="large"
                        min={1}
                        max={100}
                        precision={0}
                        value={topN}
                        onChange={(value) => onTopNChange(Number(value ?? 1))}
                        onPressEnter={onLoc}
                        placeholder="10"
                    />
                </label>

                <Button size="large" icon={<Filter size={16} />} onClick={onLoc}>
                    Lọc
                </Button>

                {dangLocTop && (
                    <Button size="large" icon={<X size={16} />} onClick={onBoLoc}>
                        Bỏ lọc
                    </Button>
                )}
            </div>

            <Button
                className="toolbar__add"
                type="primary"
                size="large"
                icon={<Plus size={16} />}
                onClick={onCreate}
            >
                Thêm sản phẩm
            </Button>
        </div>
    );
}
