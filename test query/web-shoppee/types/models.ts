/**
 * Kiểu dữ liệu dùng chung giữa backend (lib/queries) và frontend.
 * Tên field giữ ĐÚNG tên cột trong database để khỏi phải map 2 lần.
 *
 * File này chỉ chứa type/const thuần (không import gì phía server),
 * nên component 'use client' import được.
 */

/** 6 trạng thái hợp lệ theo CHECK constraint của bảng San_pham. */
export const TRANG_THAI_SAN_PHAM = [
    'Đang bán',
    'Hết hàng',
    'Đã ẩn',
    'Tạm ngưng bán',
    'Đang chờ duyệt',
    'Bị khóa',
] as const;

export type TrangThaiSanPham = (typeof TRANG_THAI_SAN_PHAM)[number];

/** Một dòng trong bảng sản phẩm (kết quả của sp_LayDanhSachSanPhamTheoShop). */
export interface SanPhamRow {
    Ma_San_pham: string;
    Ten_san_pham: string;
    Ten_danh_muc: string;
    Gia_ban_hien_tai: number;
    So_luong_ton_kho: number;
    Trang_thai_san_pham: TrangThaiSanPham;
}

export interface SanPham {
    Ma_San_pham: string;
    Ten_san_pham: string;
    Mo_ta_san_pham: string;
    Gia_ban_hien_tai: number;
    Trang_thai_san_pham: TrangThaiSanPham;
    Ma_Danh_muc: string;
    ID_Cua_hang: string;
}

/** Chi tiết 1 sản phẩm: thông tin sản phẩm + tên danh mục + danh sách biến thể. */
export interface SanPhamChiTiet extends SanPham {
    Ten_danh_muc: string;
    bienThe: BienThe[];
}

export interface BienThe {
    Ma_San_pham: string;
    Ma_bien_the: string;
    Mau_sac: string;
    Kich_co: string;
    So_luong_ton_kho: number;
}

export interface DanhMuc {
    Ma_Danh_muc: string;
    Ten_danh_muc: string;
    Ma_Danh_muc_Cha: string | null;
}

export interface CuaHang {
    ID_Cua_hang: string;
    Ten_Shop: string;
    Anh_dai_dien_Shop: string | null;
    So_dien_thoai: string | null;
    Dia_chi_Shop: string;
    Loai_shop: string | null;
    Mo_ta_Shop: string | null;
    ID_Nha_dieu_hanh: string;
}

/** Body của POST /api/san-pham (tạo sản phẩm kèm 1 biến thể đầu tiên). */
export interface TaoSanPhamInput {
    Ma_San_pham: string;
    Ten_san_pham: string;
    Mo_ta_san_pham: string;
    Gia_ban_hien_tai: number;
    Trang_thai_san_pham: TrangThaiSanPham;
    Ma_Danh_muc: string;
    ID_Cua_hang: string;
    /** Bỏ trống thì procedure tự tạo biến thể mặc định 'B_DEFAULT'. */
    Ma_bien_the?: string;
    Mau_sac?: string;
    Kich_co?: string;
    So_luong_ton_kho: number;
}

/**
 * Body của PATCH /api/san-pham/[maSanPham] — gửi field nào thì sửa field đó,
 * field không gửi sẽ giữ nguyên giá trị hiện tại.
 */
export interface SuaSanPhamInput {
    Ten_san_pham?: string;
    Mo_ta_san_pham?: string;
    Gia_ban_hien_tai?: number;
    Trang_thai_san_pham?: TrangThaiSanPham;
    Ma_Danh_muc?: string;
}

/** Dữ liệu đầy đủ dùng để gọi sp_SuaSanPham (procedure yêu cầu đủ 6 tham số). */
export interface CapNhatSanPhamInput {
    Ma_San_pham: string;
    Ten_san_pham: string;
    Mo_ta_san_pham: string;
    Gia_ban_hien_tai: number;
    Trang_thai_san_pham: TrangThaiSanPham;
    Ma_Danh_muc: string;
}

/** Một dòng của sp_ThongKeTopSanPhamTheoShop. */
export interface TopSanPham {
    ID_Cua_hang: string;
    Ten_Shop: string;
    Thu_hang: number;
    Ma_San_pham: string;
    Ten_san_pham: string;
    So_don_hang: number;
    Tong_so_luong_ban: number;
    Don_gia_trung_binh: number;
    Tong_doanh_thu: number;
}
