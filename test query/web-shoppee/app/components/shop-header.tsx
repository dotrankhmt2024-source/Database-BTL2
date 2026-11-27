'use client';

import { Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import { ChevronDown, Search } from 'lucide-react';
import type { CuaHang } from '@/types/models';

interface ShopHeaderProps {
    shops: CuaHang[];
    shopId: string;
    onChangeShop: (id: string) => void;
}

/**
 * Header cam. Ô tìm kiếm chỉ để hiển thị (không có chức năng theo yêu cầu).
 * Bấm vào tên shop (góc phải) để đổi shop đang xem.
 */
export default function ShopHeader({ shops, shopId, onChangeShop }: ShopHeaderProps) {
    const cuaHangDangChon = shops.find((shop) => shop.ID_Cua_hang === shopId);

    const items: MenuProps['items'] = shops.length
        ? shops.map((shop) => ({ key: shop.ID_Cua_hang, label: shop.Ten_Shop }))
        : [{ key: 'empty', label: 'Chưa tải được danh sách shop', disabled: true }];

    const onMenuClick: MenuProps['onClick'] = ({ key }) => onChangeShop(key);

    return (
        <header className="shop-header">
            <div className="container">
                <div className="shop-header__top">
                    <span className="shop-header__link">Trợ giúp</span>
                    <span className="shop-header__divider">|</span>
                    <Dropdown
                        trigger={['click']}
                        menu={{ items, selectable: true, selectedKeys: [shopId], onClick: onMenuClick }}
                    >
                        <button type="button" className="shop-header__shop">
                            {cuaHangDangChon?.Ten_Shop ?? 'Chọn cửa hàng'}
                            <ChevronDown size={14} />
                        </button>
                    </Dropdown>
                </div>

                <div className="shop-header__main">
                    <div className="shop-header__brand">
                        <span className="shop-header__logo">SHOPZONE</span>
                        <span className="shop-header__tagline">Mua sắm vui • Giá tốt mỗi ngày</span>
                    </div>

                    <div className="shop-header__search">
                        <input
                            className="shop-header__search-input"
                            placeholder="Tìm sản phẩm, thương hiệu và danh mục..."
                            readOnly
                            aria-label="Tìm kiếm (chỉ hiển thị)"
                        />
                        <span className="shop-header__search-btn">
                            <Search size={18} />
                        </span>
                    </div>
                </div>
            </div>
        </header>
    );
}
