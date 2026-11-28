'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, App } from 'antd';
import { apiFetch, buildQuery } from '@/lib/api/client';
import { chuanHoaTimKiem } from '@/lib/text';
import type { CuaHang, DanhMuc, SanPhamChiTiet, SanPhamRow, TopSanPham } from '@/types/models';
import ShopHeader from './shop-header';
import RevenueBar from './revenue-bar';
import ProductToolbar from './product-toolbar';
import ProductTable from './product-table';
import CreateModal from './create.modal';
import UpdateModal from './update.modal';
import DeleteModal from './delete.modal';

const SHOP_MAC_DINH = 'SH0000001';
/** Lấy đủ dữ liệu trong 1 lần rồi để antd phân trang ở client. */
const SO_DONG_TOI_DA = 100;

type TenModal = 'create' | 'update' | 'delete' | null;

interface KetQuaSanPham {
    /** Khoá của lần tải (shop + từ khoá + lần reload) để biết dữ liệu này có còn "mới" không. */
    key: string;
    rows: SanPhamRow[];
    error: string | null;
}

interface KetQuaTopDoanhThu {
    key: string;
    rows: TopSanPham[];
}

/** Bộ lọc top doanh thu đã được áp dụng (chỉ đổi khi bấm "Lọc"). */
interface BoLocTop {
    minDoanhThu: number;
    topN: number;
}

/** Trì hoãn giá trị để gõ tìm kiếm không gọi API mỗi ký tự. */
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

    // Bộ lọc top doanh thu: 2 ô nhập (chưa áp dụng) + bộ lọc đã áp dụng
    const [minDoanhThu, setMinDoanhThu] = useState(0);
    const [topN, setTopN] = useState(10);
    const [boLoc, setBoLoc] = useState<BoLocTop | null>(null);

    const [ketQua, setKetQua] = useState<KetQuaSanPham | null>(null);
    const [ketQuaTop, setKetQuaTop] = useState<KetQuaTopDoanhThu | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    const [tenModal, setTenModal] = useState<TenModal>(null);
    const [sanPhamDangChon, setSanPhamDangChon] = useState<SanPhamRow | null>(null);
    const [chiTiet, setChiTiet] = useState<SanPhamChiTiet | null>(null);
    const [dangTaiChiTiet, setDangTaiChiTiet] = useState(false);

    // Khoá của lần tải hiện tại; dữ liệu cũ hơn khoá này => đang tải
    const requestKey = `${shopId}|${tuKhoaTre}|${reloadKey}`;
    const topKey = boLoc ? `${shopId}|${boLoc.minDoanhThu}|${boLoc.topN}|${reloadKey}` : null;

    const sanPhams = useMemo(() => ketQua?.rows ?? [], [ketQua]);
    const error = ketQua?.key === requestKey ? ketQua.error : null;

    const dangTaiSanPham = ketQua?.key !== requestKey;
    const dangTaiTop = topKey !== null && ketQuaTop?.key !== topKey;
    const loading = topKey !== null ? dangTaiTop : dangTaiSanPham;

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

    // Bảng top doanh thu: chỉ tải khi đã bấm "Lọc"
    useEffect(() => {
        if (!topKey || !boLoc) return;

        const controller = new AbortController();

        apiFetch<TopSanPham[]>(
            `/api/thong-ke/top-san-pham${buildQuery({
                shopId,
                minDoanhThu: boLoc.minDoanhThu,
                topN: boLoc.topN,
            })}`,
            { signal: controller.signal }
        )
            .then(({ data }) => {
                if (controller.signal.aborted) return;
                setKetQuaTop({ key: topKey, rows: data });
            })
            .catch((err: unknown) => {
                if (controller.signal.aborted) return;
                setKetQuaTop({ key: topKey, rows: [] });
                messageRef.current.error(
                    err instanceof Error ? err.message : 'Không tải được top sản phẩm theo doanh thu.'
                );
            });

        return () => controller.abort();
    }, [topKey, shopId, boLoc]);

    // Tìm kiếm vẫn áp dụng trên bảng top (procedure không nhận từ khoá -> lọc ở client)
    const topRows = useMemo(() => {
        if (!ketQuaTop || ketQuaTop.key !== topKey) return [];

        const tuKhoaChuanHoa = chuanHoaTimKiem(tuKhoaTre);
        return ketQuaTop.rows
            .filter(
                (dong) =>
                    !tuKhoaChuanHoa ||
                    chuanHoaTimKiem(dong.Ten_san_pham).includes(tuKhoaChuanHoa) ||
                    chuanHoaTimKiem(dong.Ma_San_pham).includes(tuKhoaChuanHoa)
            )
            .sort((a, b) => a.Thu_hang - b.Thu_hang);
    }, [ketQuaTop, topKey, tuKhoaTre]);

    const taiLai = useCallback(() => setReloadKey((key) => key + 1), []);

    const doiShop = (id: string) => {
        setTenModal(null);
        setChiTiet(null);
        setKetQua(null);
        setShopId(id);
    };

    const apDungLoc = () => {
        const soLuong = Math.trunc(topN);

        if (!Number.isFinite(minDoanhThu) || minDoanhThu < 0) {
            message.warning('Doanh thu tối thiểu phải lớn hơn hoặc bằng 0.');
            return;
        }
        if (!Number.isInteger(soLuong) || soLuong < 1 || soLuong > 100) {
            message.warning('Top N phải là số nguyên từ 1 đến 100.');
            return;
        }

        // Bấm Lọc lại với cùng giá trị thì không gọi lại API
        setBoLoc((cu) =>
            cu && cu.minDoanhThu === minDoanhThu && cu.topN === soLuong
                ? cu
                : { minDoanhThu, topN: soLuong }
        );
    };

    const boLocTop = () => setBoLoc(null);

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
                    dangLocTop={topKey !== null}
                    minDoanhThu={minDoanhThu}
                    topN={topN}
                    onMinDoanhThuChange={setMinDoanhThu}
                    onTopNChange={setTopN}
                    onLoc={apDungLoc}
                    onBoLoc={boLocTop}
                    onCreate={() => setTenModal('create')}
                />

                {error && <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} />}

                <ProductTable
                    cheDo={topKey !== null ? 'top' : 'default'}
                    rows={sanPhams}
                    topRows={topRows}
                    loading={loading}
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
