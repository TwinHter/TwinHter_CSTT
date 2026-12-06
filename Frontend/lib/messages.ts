import { isAxiosError } from "axios";

export const ERROR_CODES = {
    "AUTH.USERNAME_EXISTS": "Tên đăng nhập đã tồn tại",
    "AUTH.EMAIL_EXISTS": "Email đã được sử dụng",
    "AUTH.INVALID_CREDENTIALS": "Tên đăng nhập/email hoặc mật khẩu không đúng",
    "AUTH.INVALID_REFRESH_TOKEN":
        "Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại",
    "AUTH.USER_NOT_FOUND": "Không tìm thấy tài khoản",
    "AUTH.UNAUTHORIZED": "Bạn cần đăng nhập để tiếp tục",
    "CHECKLIST.NOT_FOUND": "Không tìm thấy danh sách bài tập",
    "CHECKLIST.FORBIDDEN": "Bạn không có quyền truy cập danh sách bài tập này",
    "CHECKLIST.DUPLICATE_PROBLEM": "Bài tập này đã có trong danh sách",
    "HISTORY.NOT_FOUND": "Không tìm thấy lịch sử luyện tập",
    "HISTORY.FORBIDDEN": "Bạn không có quyền truy cập lịch sử này",
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;

export const MESSAGES = {
    auth: {
        loginSuccess: "Đăng nhập thành công",
        registerSuccess: "Đăng ký tài khoản thành công",
        logoutSuccess: "Đã đăng xuất",
        sessionExpired: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại",
        loginFailed: "Đăng nhập thất bại, vui lòng thử lại",
        registerFailed: "Đăng ký thất bại, vui lòng thử lại",
        invalidCredentials: "Tên đăng nhập/email hoặc mật khẩu không đúng",
        accountExists: "Tên đăng nhập hoặc email đã tồn tại",
    },
    validation: {
        usernameOrEmailRequired: "Vui lòng nhập tên đăng nhập hoặc email",
        usernameRequired: "Vui lòng nhập tên đăng nhập",
        usernameLength: "Tên đăng nhập phải từ 3 đến 50 ký tự",
        emailInvalid: "Vui lòng nhập địa chỉ email hợp lệ",
        passwordMinLength: "Mật khẩu phải có ít nhất 6 ký tự",
        passwordMismatch: "Mật khẩu xác nhận không khớp",
    },
    network: {
        connectionError:
            "Không thể kết nối tới máy chủ, vui lòng kiểm tra kết nối mạng",
        serverError: "Lỗi máy chủ, vui lòng thử lại sau",
        unknownError: "Đã xảy ra lỗi, vui lòng thử lại",
    },
} as const;

interface ApiErrorPayload {
    code?: string;
    message?: string;
    error?: string;
    title?: string;
}

function isErrorCode(value: string): value is ErrorCode {
    return Object.prototype.hasOwnProperty.call(ERROR_CODES, value);
}

export function resolveApiErrorMessage(
    error: unknown,
    fallback: string = MESSAGES.network.unknownError
): string {
    if (isAxiosError(error)) {
        const data = error.response?.data as ApiErrorPayload | undefined;

        if (data?.code && isErrorCode(data.code)) {
            return ERROR_CODES[data.code];
        }
        if (data?.message) {
            return isErrorCode(data.message)
                ? ERROR_CODES[data.message]
                : data.message;
        }
        if (data?.error) {
            return data.error;
        }
        if (data?.title) {
            return data.title;
        }

        const status = error.response?.status;
        if (status === 401) {
            return MESSAGES.auth.invalidCredentials;
        }
        if (status === 409) {
            return MESSAGES.auth.accountExists;
        }
        if (status && status >= 500) {
            return MESSAGES.network.serverError;
        }
        if (!error.response) {
            return MESSAGES.network.connectionError;
        }
    }

    return fallback;
}
