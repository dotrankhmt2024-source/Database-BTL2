/**
 * Lỗi ở tầng API: mọi lỗi (validate, DB, ...) đều được quy về ApiError
 * để route handler trả về đúng HTTP status + JSON thống nhất.
 */

export type ApiErrorCode =
    | 'VALIDATION_ERROR'
    | 'NOT_FOUND'
    | 'CONFLICT'
    | 'DUPLICATE'
    | 'CONSTRAINT'
    | 'DB_UNAVAILABLE'
    | 'DB_ERROR'
    | 'INTERNAL_ERROR';

export class ApiError extends Error {
    constructor(
        readonly status: number,
        readonly code: ApiErrorCode,
        message: string
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

export const validationError = (message: string) => new ApiError(400, 'VALIDATION_ERROR', message);

export const notFound = (message: string) => new ApiError(404, 'NOT_FOUND', message);

export const conflict = (message: string) => new ApiError(409, 'CONFLICT', message);

/** Hình dạng lỗi mà mysql2 ném ra. */
interface DbErrorLike {
    code?: unknown;
    errno?: unknown;
    sqlState?: unknown;
    sqlMessage?: unknown;
}

function isDbError(value: unknown): value is DbErrorLike {
    return (
        typeof value === 'object' &&
        value !== null &&
        ('errno' in value || 'sqlState' in value || 'code' in value)
    );
}

function asText(value: unknown): string | undefined {
    return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

/**
 * Chuyển lỗi bất kỳ thành ApiError.
 *
 * Procedure trong dự án dùng `SIGNAL SQLSTATE '45000'` kèm message tiếng Việt
 * ("Lỗi: Giá bán hiện tại phải lớn hơn 0.", ...) nên các lỗi đó được trả về
 * nguyên văn cho frontend hiển thị, với HTTP 400.
 */
export function toApiError(error: unknown): ApiError {
    if (error instanceof ApiError) return error;

    if (error instanceof Error && error.message.startsWith('Thiếu biến môi trường')) {
        return new ApiError(500, 'DB_UNAVAILABLE', error.message);
    }

    if (isDbError(error)) {
        const errno = typeof error.errno === 'number' ? error.errno : undefined;
        const code = asText(error.code);
        const sqlState = asText(error.sqlState);
        const sqlMessage = asText(error.sqlMessage);

        // Lỗi nghiệp vụ do procedure tự SIGNAL -> 400
        if (sqlState === '45000') {
            return new ApiError(400, 'VALIDATION_ERROR', sqlMessage ?? 'Dữ liệu không hợp lệ.');
        }

        switch (errno) {
            case 1062:
                return new ApiError(409, 'DUPLICATE', 'Dữ liệu đã tồn tại (trùng khoá chính hoặc UNIQUE).');
            case 1451:
            case 1452:
                return new ApiError(409, 'CONSTRAINT', 'Dữ liệu đang được bảng khác tham chiếu (ràng buộc khoá ngoại).');
            case 1406:
                return new ApiError(400, 'VALIDATION_ERROR', 'Dữ liệu vượt quá độ dài cho phép của cột.');
            case 1366:
            case 1265:
            case 1292:
                return new ApiError(400, 'VALIDATION_ERROR', 'Dữ liệu sai định dạng (số/ngày).');
            case 1045:
                return new ApiError(500, 'DB_UNAVAILABLE', 'Sai tài khoản hoặc mật khẩu MySQL — kiểm tra DB_USER / DB_PASSWORD trong .env.local.');
            case 1049:
                return new ApiError(500, 'DB_UNAVAILABLE', 'Không tìm thấy database — kiểm tra DB_NAME trong .env.local.');
            case 1305:
                return new ApiError(500, 'DB_ERROR', 'Procedure chưa tồn tại trong database — chạy file query.sql để tạo procedure/function trước.');
            default:
                break;
        }

        if (code && ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'EHOSTUNREACH', 'PROTOCOL_CONNECTION_LOST'].includes(code)) {
            return new ApiError(503, 'DB_UNAVAILABLE', 'Không kết nối được MySQL — kiểm tra MySQL đã chạy và thông tin trong .env.local.');
        }

        return new ApiError(500, 'DB_ERROR', 'Lỗi truy vấn database.');
    }

    return new ApiError(500, 'INTERNAL_ERROR', 'Lỗi máy chủ.');
}
