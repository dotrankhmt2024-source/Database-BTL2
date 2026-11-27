import { validationError } from './errors';

/**
 * Validate dữ liệu đầu vào ở phía server (không tin dữ liệu từ client).
 * Mọi hàm đều throw ApiError 400 kèm message tiếng Việt để modal hiển thị trực tiếp.
 */

export function requireString(
    value: unknown,
    field: string,
    opts: { min?: number; max?: number } = {}
): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
        throw validationError(`${field} không được để trống.`);
    }
    const trimmed = value.trim();
    if (opts.min !== undefined && trimmed.length < opts.min) {
        throw validationError(`${field} phải có ít nhất ${opts.min} ký tự.`);
    }
    if (opts.max !== undefined && trimmed.length > opts.max) {
        throw validationError(`${field} tối đa ${opts.max} ký tự.`);
    }
    return trimmed;
}

/** Trả về null nếu không truyền (dùng cho field không bắt buộc). */
export function optionalString(
    value: unknown,
    field: string,
    opts: { max?: number } = {}
): string | null {
    if (value === undefined || value === null || value === '') return null;
    return requireString(value, field, opts);
}

/**
 * Mã khoá chính trong DB là CHAR(9) nên tối đa 9 ký tự ('SP0000001', 'P001', ...).
 * Tham số `length` chỉ truyền khi thật sự cần đúng độ dài.
 */
export function requireId(value: unknown, field: string, length?: number): string {
    const id = requireString(value, field, { max: 9 });
    if (length !== undefined && id.length !== length) {
        throw validationError(`${field} phải có đúng ${length} ký tự.`);
    }
    return id;
}

export function optionalId(value: unknown, field: string, length?: number): string | null {
    if (value === undefined || value === null || value === '') return null;
    return requireId(value, field, length);
}

export function requireNumber(
    value: unknown,
    field: string,
    opts: { min?: number; max?: number; integer?: boolean } = {}
): number {
    const number =
        typeof value === 'number'
            ? value
            : typeof value === 'string' && value.trim() !== ''
              ? Number(value)
              : Number.NaN;

    if (!Number.isFinite(number)) {
        throw validationError(`${field} phải là số.`);
    }
    if (opts.integer && !Number.isInteger(number)) {
        throw validationError(`${field} phải là số nguyên.`);
    }
    if (opts.min !== undefined && number < opts.min) {
        throw validationError(`${field} phải lớn hơn hoặc bằng ${opts.min}.`);
    }
    if (opts.max !== undefined && number > opts.max) {
        throw validationError(`${field} phải nhỏ hơn hoặc bằng ${opts.max}.`);
    }
    return number;
}

export function requireEnum<T extends string>(
    value: unknown,
    field: string,
    allowed: readonly T[]
): T {
    if (typeof value !== 'string' || !allowed.includes(value as T)) {
        throw validationError(`${field} không hợp lệ. Chỉ nhận: ${allowed.join(' | ')}.`);
    }
    return value as T;
}

/** Ngày dạng YYYY-MM-DD (dùng cho tham số DATE của procedure/function). */
export function requireDate(value: unknown, field: string): string {
    const text = requireString(value, field);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(Date.parse(text))) {
        throw validationError(`${field} phải có dạng YYYY-MM-DD.`);
    }
    return text;
}

/** page/pageSize từ query string, đã chặn giá trị âm hoặc quá lớn. */
export function parsePagination(searchParams: URLSearchParams): { page: number; pageSize: number; offset: number } {
    const page = Math.max(1, Math.trunc(Number(searchParams.get('page') ?? '1')) || 1);
    const rawPageSize = Math.trunc(Number(searchParams.get('pageSize') ?? '10')) || 10;
    const pageSize = Math.min(100, Math.max(1, rawPageSize));
    return { page, pageSize, offset: (page - 1) * pageSize };
}

/** Đọc body JSON; body rỗng / sai JSON / không phải object đều thành lỗi 400. */
export async function readJson(request: Request): Promise<Record<string, unknown>> {
    try {
        const body: unknown = await request.json();
        if (typeof body !== 'object' || body === null || Array.isArray(body)) {
            throw new Error('Body không phải object.');
        }
        return body as Record<string, unknown>;
    } catch {
        throw validationError('Body phải là JSON object hợp lệ.');
    }
}
