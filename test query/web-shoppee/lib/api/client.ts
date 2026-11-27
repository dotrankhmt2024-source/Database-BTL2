/**
 * Helper dùng ở phía CLIENT (frontend).
 *
 * File này KHÔNG import gì từ server (không `server-only`, không mysql2) nên
 * component 'use client' import thoải mái.
 */

import type { PaginationMeta } from './response';

/** Lỗi ném ra khi API trả 4xx/5xx — message đã là tiếng Việt để hiện thẳng lên UI. */
export class ApiClientError extends Error {
    constructor(
        readonly status: number,
        readonly code: string,
        message: string
    ) {
        super(message);
        this.name = 'ApiClientError';
    }
}

interface Envelope<T> {
    ok?: boolean;
    data?: T;
    meta?: PaginationMeta;
    error?: { code?: string; message?: string };
}

/**
 * Gọi API nội bộ và trả về { data, meta }.
 *
 *   const { data, meta } = await apiFetch<SanPhamRow[]>(`/api/san-pham${buildQuery({ shopId })}`);
 *
 * Lỗi → throw ApiClientError.
 */
export async function apiFetch<T>(
    path: string,
    init: RequestInit = {}
): Promise<{ data: T; meta?: PaginationMeta }> {
    const headers = new Headers(init.headers);
    if (init.body !== undefined && init.body !== null && !headers.has('content-type')) {
        headers.set('content-type', 'application/json');
    }

    const response = await fetch(path, { ...init, headers, cache: 'no-store' });

    // 204 No Content: thành công nhưng không có body
    if (response.status === 204) {
        return { data: undefined as T };
    }

    let body: Envelope<T> | null = null;
    try {
        body = (await response.json()) as Envelope<T>;
    } catch {
        body = null; // body rỗng hoặc không phải JSON
    }

    if (!response.ok || body?.ok !== true) {
        throw new ApiClientError(
            response.status,
            body?.error?.code ?? 'HTTP_ERROR',
            body?.error?.message ?? `Yêu cầu thất bại (HTTP ${response.status}).`
        );
    }

    return { data: body.data as T, meta: body.meta };
}

/** Ghép query string, tự bỏ qua giá trị rỗng/null/undefined. */
export function buildQuery(
    params: Record<string, string | number | boolean | null | undefined>
): string {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value === null || value === undefined || value === '') continue;
        search.set(key, String(value));
    }
    const queryString = search.toString();
    return queryString ? `?${queryString}` : '';
}
