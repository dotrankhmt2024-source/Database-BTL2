'use client';

import { Button, Dropdown, Input } from 'antd';
import type { MenuProps } from 'antd';
import { ChevronDown, Plus, Search } from 'lucide-react';

/** 'default' = theo tên (procedure sắp xếp sẵn); 'top' = theo doanh thu giảm dần (sp_ThongKeTopSanPhamTheoShop). */
export type SortMode = 'default' | 'top';

const NHAN_SAP_XEP: Record<SortMode, string> = {
    default: 'Sắp xếp',
    top: 'Top doanh thu',
};

const MENU_ITEMS: MenuProps['items'] = [
    { key: 'default', label: 'Mặc định (theo tên)' },
    { key: 'top', label: 'Top doanh thu' },
];

interface ProductToolbarProps {
    tuKhoa: string;
    onTuKhoaChange: (value: string) => void;
    sortMode: SortMode;
    onSortModeChange: (mode: SortMode) => void;
    onCreate: () => void;
}

export default function ProductToolbar({
    tuKhoa,
    onTuKhoaChange,
    sortMode,
    onSortModeChange,
    onCreate,
}: ProductToolbarProps) {
    const onMenuClick: MenuProps['onClick'] = ({ key }) => onSortModeChange(key as SortMode);

    return (
        <div className="card toolbar">
            <Input
                className="toolbar__search"
                size="large"
                allowClear
                prefix={<Search size={16} />}
                placeholder="Tìm theo tên hoặc mã sản phẩm..."
                value={tuKhoa}
                onChange={(event) => onTuKhoaChange(event.target.value)}
            />

            <Dropdown
                trigger={['click']}
                menu={{ items: MENU_ITEMS, selectable: true, selectedKeys: [sortMode], onClick: onMenuClick }}
            >
                <Button size="large">
                    {NHAN_SAP_XEP[sortMode]}
                    <ChevronDown size={14} />
                </Button>
            </Dropdown>

            <Button type="primary" size="large" icon={<Plus size={16} />} onClick={onCreate}>
                Thêm sản phẩm
            </Button>
        </div>
    );
}
