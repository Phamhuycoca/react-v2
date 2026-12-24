import axios from 'axios'
import { getAccessToken, setAccessToken } from './accessToken'
import { API_BASE_URL, API_TIMEOUT } from './config'

// Sửa đường dẫn và kiểu dữ liệu cho khớp với backend.
const REFRESH_URL = '/auth/refresh'

interface RefreshResponse {
  access_token: string
}

async function requestNewToken(): Promise<string> {
  // Dùng axios gốc để không đi qua interceptor của http, tránh lặp vô hạn.
  // Trình duyệt tự gửi refresh token trong cookie httpOnly nhờ withCredentials.
  const { data } = await axios.post<RefreshResponse>(REFRESH_URL, undefined, {
    baseURL: API_BASE_URL,
    timeout: API_TIMEOUT,
    withCredentials: true,
  })
  if (!data?.access_token) {
    throw new Error('Response refresh token không có access_token')
  }
  return data.access_token
}

/** Các tab dùng chung cookie nên phải refresh lần lượt, tránh gửi trùng một refresh token đã dùng. */
function withTabLock<T>(task: () => Promise<T>): Promise<T> {
  // navigator.locks chỉ có trên HTTPS hoặc localhost.
  return navigator.locks ? navigator.locks.request('refresh_token', task) : task()
}

let sessionExpiredHandler: (() => void) | undefined

/** Đăng ký việc cần làm khi hết phiên, ví dụ chuyển về trang đăng nhập. */
export function onSessionExpired(handler: () => void) {
  sessionExpiredHandler = handler
}

export function expireSession() {
  setAccessToken(null)
  sessionExpiredHandler?.()
}

function isRejectedByServer(error: unknown) {
  return axios.isAxiosError(error) && [400, 401, 403].includes(error.response?.status ?? 0)
}

async function refresh(): Promise<boolean> {
  const previousToken = getAccessToken()

  try {
    const newToken = await withTabLock(requestNewToken)
    // Người dùng đã đăng xuất hoặc đăng nhập lại trong lúc chờ: không ghi đè.
    if (getAccessToken() === previousToken) setAccessToken(newToken)
  } catch (error) {
    // Lỗi mạng hoặc lỗi 5xx: giữ phiên để lần sau thử lại.
    if (!isRejectedByServer(error)) throw error
    // Chưa từng đăng nhập (mới mở app) thì không tính là hết phiên.
    if (previousToken !== null && getAccessToken() === previousToken) expireSession()
  }
  return getAccessToken() !== null
}

let pending: Promise<boolean> | null = null

/** Trả về true nếu có token để gửi lại request. Các lời gọi đồng thời dùng chung một lần refresh. */
export function refreshSession(): Promise<boolean> {
  pending ??= refresh().finally(() => {
    pending = null
  })
  return pending
}

/** Chờ lần refresh đang chạy (nếu có) kết thúc, bất kể kết quả. */
export async function waitForPendingRefresh() {
  await pending?.catch(() => undefined)
}

let restored = false

/** Lấy lại phiên từ cookie khi mới mở app. Chỉ chạy một lần, trừ khi gặp lỗi mạng hoặc 5xx. */
export async function restoreSession() {
  if (restored || getAccessToken() !== null) return
  await refreshSession()
  restored = true
}
