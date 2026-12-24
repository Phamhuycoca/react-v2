import axios from 'axios'
import { catchError, defer, map, of, switchMap } from 'rxjs'
import { getAccessToken, setAccessToken } from './accessToken'
import { api } from './http'
import { expireSession, waitForPendingRefresh } from './refreshToken'

// Sửa đường dẫn và kiểu dữ liệu cho khớp với backend.
export interface LoginRequest {
  username: string
  password: string
}

// Refresh token được backend đặt qua Set-Cookie, không nằm trong response body.
interface LoginResponse {
  access_token: string
}

// withCredentials để trình duyệt nhận và gửi cookie khi API khác origin.
const authConfig = { skipAuth: true, withCredentials: true }

// Báo cho các tab khác khi đăng xuất.
const authChannel = new BroadcastChannel('auth')
authChannel.onmessage = () => {
  if (isLoggedIn()) expireSession()
}

export const login = (body: LoginRequest) =>
  api.post<LoginResponse>('/auth/login', body, authConfig).pipe(
    map((data) => {
      if (!data?.access_token) {
        throw new Error('Response đăng nhập thiếu access_token')
      }
      setAccessToken(data.access_token)
    }),
  )

/** Backend phải xóa cookie, nên nếu gọi API thất bại thì phát lỗi và vẫn giữ phiên. */
export const logout = () =>
  // Chờ refresh đang chạy xong, tránh việc nó đặt lại cookie sau khi đã đăng xuất.
  defer(waitForPendingRefresh).pipe(
    switchMap(() => api.post<unknown>('/auth/logout', undefined, authConfig)),
    catchError((error: unknown) => {
      // 401: phiên trên server đã hết, coi như đăng xuất xong.
      if (axios.isAxiosError(error) && error.response?.status === 401) return of(undefined)
      throw error
    }),
    map(() => {
      setAccessToken(null)
      authChannel.postMessage('logout')
    }),
  )

export function isLoggedIn() {
  return getAccessToken() !== null
}
