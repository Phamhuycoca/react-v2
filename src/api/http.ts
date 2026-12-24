import axios, { type AxiosRequestConfig } from 'axios'
import { map } from 'rxjs'
import { fromRequest } from '../rx/fromRequest'
import { getAccessToken } from './accessToken'
import { API_BASE_URL, API_TIMEOUT } from './config'
import { refreshSession } from './refreshToken'

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Không gắn token và không refresh, dùng cho API công khai như đăng nhập. */
    skipAuth?: boolean
    /** Dùng nội bộ: request đã được gửi lại sau khi refresh. */
    _retried?: boolean
  }
}

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
})

http.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token && !config.skipAuth) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

http.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error) || !error.config) throw error

  const { config } = error
  if (error.response?.status !== 401 || config.skipAuth || config._retried) throw error

  // Token đã được làm mới trong lúc request này đang chạy thì chỉ cần gửi lại.
  const currentToken = getAccessToken()
  if (currentToken === null) throw error
  const hasNewerToken = config.headers.get('Authorization') !== `Bearer ${currentToken}`

  if (!hasNewerToken && !(await refreshSession())) throw error

  config._retried = true
  return http.request(config)
})

type RequestOptions = Omit<AxiosRequestConfig, 'url' | 'method' | 'data' | 'signal'>

const request = <T>(config: AxiosRequestConfig) =>
  fromRequest((signal) => http.request<T>({ ...config, signal })).pipe(map(({ data }) => data))

/**
 * Các hàm gọi API, trả về Observable phát ra data của response.
 * Request chỉ được gửi khi subscribe, mỗi lần subscribe là một request, unsubscribe thì hủy request.
 */
export const api = {
  get: <T>(url: string, options?: RequestOptions) =>
    request<T>({ ...options, url, method: 'get' }),
  post: <T>(url: string, data?: unknown, options?: RequestOptions) =>
    request<T>({ ...options, url, data, method: 'post' }),
  put: <T>(url: string, data?: unknown, options?: RequestOptions) =>
    request<T>({ ...options, url, data, method: 'put' }),
  patch: <T>(url: string, data?: unknown, options?: RequestOptions) =>
    request<T>({ ...options, url, data, method: 'patch' }),
  delete: <T>(url: string, options?: RequestOptions) =>
    request<T>({ ...options, url, method: 'delete' }),
}
