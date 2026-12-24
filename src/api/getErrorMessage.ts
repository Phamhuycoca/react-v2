import axios from 'axios'

/** Chuyển lỗi gọi API thành thông báo cho người dùng. */
export function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: unknown }>(error) && error.response) {
    const { status, data } = error.response
    if (status === 403) return 'Bạn không có quyền thực hiện thao tác này.'
    // Lỗi 4xx thường kèm lý do cụ thể từ backend, ví dụ trùng tên đăng nhập.
    if (status < 500 && typeof data?.message === 'string') return data.message
  }
  return 'Có lỗi xảy ra. Vui lòng thử lại sau.'
}
