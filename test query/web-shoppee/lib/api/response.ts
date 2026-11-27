import { toApiError } from './errors';

/** Thông tin phân trang trả kèm danh sách. */
export interface PaginationMeta {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
}

export interface ApiSuccessBody<T> {
    ok: true;
    data: T;
    meta?: PaginationMeta;
}

export interface ApiErrorBody {
    ok: false;
    error: {
        code: string;
        message: string;
    };
}

const JSON_HEADERS: HeadersInit = {
    'content-type': 'application/json; charset=utf-8',
    // Dữ liệu lấy từ DB nên không cho cache ở bất kỳ tầng nào
    'cache-control': 'no-store',
};

/** Trả về JSON thành công: { ok: true, data, meta? } */
export function ok<T>(data: T, init?: { status?: number; meta?: PaginationMeta }): Response {
    const body: ApiSuccessBody<T> = init?.meta ? { ok: true, data, meta: init.meta } : { ok: true, data };
    return new Response(JSON.stringify(body), {
        status: init?.status ?? 200,
        headers: JSON_HEADERS,
    });
}

/** Trả về JSON lỗi: { ok: false, error: { code, message } } */
export function fail(error: unknown): Response {
    const apiError = toApiError(error);
    if (apiError.status >= 500) {
        // Chỉ log ở server, không trả chi tiết nội bộ ra ngoài
        console.error('[api]', error);
    }
    const body: ApiErrorBody = {
        ok: false,
        error: { code: apiError.code, message: apiError.message },
    };
    return new Response(JSON.stringify(body), {
        status: apiError.status,
        headers: JSON_HEADERS,
    });
}

/**
 * Bọc toàn bộ thân route handler để không phải try/catch ở từng route:
 *
 *   export async function GET(request: Request) {
 *       return handle(async () => { ... return ok(data); });
 *   }
 */
export async function handle(fn: () => Promise<Response>): Promise<Response> {
    try {
        return await fn();
    } catch (error) {
        return fail(error);
    }
}
