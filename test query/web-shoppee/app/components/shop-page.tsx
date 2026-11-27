'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, App } from 'antd';
import { apiFetch, buildQuery } from '@/lib/api/client';
import type { CuaHang, DanhMuc, SanPhamChiTiet, SanPhamRow, TopSanPham } from '@/types/models';
import ShopHeader from './shop-header';
import RevenueBar from './revenue-bar';
import ProductToolbar, { type SortMode } from './product-toolbar';
import ProductTable, { type SanPhamRowView } from './product-table';
import CreateModal from './create.modal';
import UpdateModal from './update.modal';
import DeleteModal from './delete.modal';

const SHOP_MAC_DINH = 'SH0000001';
const SO_DONG_TOI_DA = 100;

type TenModal = 'create' | 'update' | 'delete' | null;

interface KetQuaSanPham {
    key: string;
    rows: SanPhamRow[];
    error: string | null;
}


function useDebounce<T>(value: T, delay = 350): T {
    const [giaTriTre, setGiaTriTre] = useState(value);

    useEffect(() => {
        const hen = setTimeout(() => setGiaTriTre(value), delay);
        return () => clearTimeout(hen);
    }, [value, delay]);

    return giaTriTre;
}

export default function ShopPage() {
    const { message } = App.useApp();
    // Giữ message trong ref để effect không phải phụ thuộc vào identity của nó
    const messageRef = useRef(message);
    useEffect(() => {
        messageRef.current = message;
    }, [message]);

    const [shops, setShops] = useState<CuaHang[]>([]);
    const [danhMucs, setDanhMucs] = useState<DanhMuc[]>([]);
    const [shopId, setShopId] = useState(SHOP_MAC_DINH);

    const [tuKhoa, setTuKhoa] = useState('');
    const tuKhoaTre = useDebounce(tuKhoa);
    const [sortMode, setSortMode] = useState<SortMode>('default');

    const [ketQua, setKetQua] = useState<KetQuaSanPham | null>(null);
    const [doanhThuTheoSanPham, setDoanhThuTheoSanPham] = useState<Record<string, number>>({});
    const [reloadKey, setReloadKey] = useState(0);

    const [tenModal, setTenModal] = useState<TenModal>(null);
    const [sanPhamDangChon, setSanPhamDangChon] = useState<SanPhamRow | null>(null);
    const [chiTiet, setChiTiet] = useState<SanPhamChiTiet | null>(null);
    const [dangTaiChiTiet, setDangTaiChiTiet] = useState(false);

    // Khoá của lần tải hiện tại; dữ liệu cũ hơn khoá này => đang tải
    const requestKey = `${shopId}|${tuKhoaTre}|${reloadKey}`;
    const sanPhams = useMemo(() => ketQua?.rows ?? [], [ketQua]);
    const loading = ketQua?.key !== requestKey;
    const error = ketQua?.key === requestKey ? ketQua.error : null;

    // Danh sách shop (dropdown trên header) + danh mục (select trong modal)
    useEffect(() => {
        let huy = false;

        Promise.all([apiFetch<CuaHang[]>('/api/cua-hang'), apiFetch<DanhMuc[]>('/api/danh-muc')])
            .then(([shopRes, danhMucRes]) => {
                if (huy) return;
                setShops(shopRes.data);
                setDanhMucs(danhMucRes.data);
            })
            .catch((err: unknown) => {
                if (huy) return;
                messageRef.current.error(
                    err instanceof Error ? err.message : 'Không tải được danh sách shop/danh mục.'
                );
            });

        return () => {
            huy = true;
        };
    }, []);

    // Danh sách sản phẩm: đổi shop / gõ tìm kiếm / sau khi thêm-sửa-xóa
    useEffect(() => {
        const controller = new AbortController();

        apiFetch<SanPhamRow[]>(
            `/api/san-pham${buildQuery({
                shopId,
                tuKhoa: tuKhoaTre,
                pageSize: SO_DONG_TOI_DA,
            })}`,
            { signal: controller.signal }
        )
            .then(({ data }) => {
                if (controller.signal.aborted) return;
                setKetQua({ key: requestKey, rows: data, error: null });
            })
            .catch((err: unknown) => {
                if (controller.signal.aborted) return;
                setKetQua({
                    key: requestKey,
                    rows: [],
                    error: err instanceof Error ? err.message : 'Không tải được danh sách sản phẩm.',
                });
            });

        return () => controller.abort();
    }, [requestKey, shopId, tuKhoaTre]);

    // Doanh thu từng sản phẩm khi chọn "Top doanh thu" — dùng sp_ThongKeTopSanPhamTheoShop
    useEffect(() => {
        if (sortMode !== 'top') return;

        const controller = new AbortController();

        apiFetch<TopSanPham[]>(
            `/api/thong-ke/top-san-pham${buildQuery({ shopId, topN: SO_DONG_TOI_DA })}`,
            { signal: controller.signal }
        )
            .then(({ data }) => {
                if (controller.signal.aborted) return;
                const bang: Record<string, number> = {};
                data.forEach((dong) => {
                    bang[dong.Ma_San_pham] = dong.Tong_doanh_thu;
                });
                setDoanhThuTheoSanPham(bang);
            })
            .catch((err: unknown) => {
                if (controller.signal.aborted) return;
                messageRef.current.error(
                    err instanceof Error ? err.message : 'Không tải được doanh thu sản phẩm.'
                );
            });

        return () => controller.abort();
    }, [shopId, sortMode, reloadKey]);

    const rows = useMemo<SanPhamRowView[]>(() => {
        if (sortMode !== 'top') return sanPhams.map((sanPham) => ({ ...sanPham, DoanhThu: null }));

        return sanPhams
            .map((sanPham) => ({
                ...sanPham,
                DoanhThu: doanhThuTheoSanPham[sanPham.Ma_San_pham] ?? null,
            }))
            .sort((a, b) => (b.DoanhThu ?? -1) - (a.DoanhThu ?? -1));
    }, [sanPhams, doanhThuTheoSanPham, sortMode]);

    const taiLai = useCallback(() => setReloadKey((key) => key + 1), []);

    const doiShop = (id: string) => {
        setTenModal(null);
        setChiTiet(null);
        setKetQua(null);
        setDoanhThuTheoSanPham({});
        setShopId(id);
    };

    const moChiTiet = useCallback(
        async (row: SanPhamRow, modal: 'update' | 'delete') => {
            setSanPhamDangChon(row);
            setChiTiet(null);
            setTenModal(modal);
            setDangTaiChiTiet(true);

            try {
                const { data } = await apiFetch<SanPhamChiTiet>(
                    `/api/san-pham/${encodeURIComponent(row.Ma_San_pham)}`
                );
                setChiTiet(data);
            } catch (err) {
                message.error(err instanceof Error ? err.message : 'Không tải được chi tiết sản phẩm.');
                setTenModal(null);
            } finally {
                setDangTaiChiTiet(false);
            }
        },
        [message]
    );

    const dongModal = () => setTenModal(null);

    return (
        <div className="page">
            <ShopHeader shops={shops} shopId={shopId} onChangeShop={doiShop} />

            <main className="container page__main">
                <h1 className="page__title">Quản lý sản phẩm</h1>
                <p className="page__subtitle">Thêm, cập nhật, xóa và tìm kiếm sản phẩm</p>

                <RevenueBar shopId={shopId} />

                <ProductToolbar
                    tuKhoa={tuKhoa}
                    onTuKhoaChange={setTuKhoa}
                    sortMode={sortMode}
                    onSortModeChange={setSortMode}
                    onCreate={() => setTenModal('create')}
                />

                {error && <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} />}

                <ProductTable
                    rows={rows}
                    loading={loading}
                    hienDoanhThu={sortMode === 'top'}
                    onEdit={(row) => void moChiTiet(row, 'update')}
                    onDelete={(row) => void moChiTiet(row, 'delete')}
                />
            </main>

            <CreateModal
                open={tenModal === 'create'}
                shopId={shopId}
                danhMucs={danhMucs}
                onClose={dongModal}
                onSaved={taiLai}
            />

            <UpdateModal
                open={tenModal === 'update'}
                chiTiet={chiTiet}
                loading={dangTaiChiTiet}
                danhMucs={danhMucs}
                onClose={dongModal}
                onSaved={taiLai}
            />

            <DeleteModal
                open={tenModal === 'delete'}
                sanPham={sanPhamDangChon}
                chiTiet={chiTiet}
                loading={dangTaiChiTiet}
                onClose={dongModal}
                onSaved={taiLai}
            />
        </div>
    );
}
