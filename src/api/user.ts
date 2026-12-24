import { lastValueFrom } from 'rxjs'
import { store } from '../store'
import { selectUser, userLoaded } from '../store/userSlice'
import { isLoggedIn } from './auth'
import { api } from './http'

// Sửa đường dẫn, kiểu dữ liệu và phần chuyển đổi bên dưới cho khớp với backend.
const CURRENT_USER_URL = '/me'

interface CurrentUserResponse {
  id: string | number
  username: string
  full_name?: string
  permissions: string[]
}

/** Trả về Promise vì loader của router cần Promise. Tải thông tin và quyền vào store. Bỏ qua nếu chưa đăng nhập hoặc đã tải, trừ khi force. */
export async function loadCurrentUser({ force = false } = {}) {
  if (!isLoggedIn() || (!force && selectUser(store.getState()))) return

  try {
    const data = await lastValueFrom(api.get<CurrentUserResponse>(CURRENT_USER_URL))
    if (!data?.username || !Array.isArray(data.permissions)) {
      throw new Error('Response thông tin người dùng thiếu username hoặc permissions')
    }
    // Đã đăng xuất trong lúc chờ.
    if (!isLoggedIn()) return
    store.dispatch(
      userLoaded({
        id: data.id,
        username: data.username,
        fullName: data.full_name || data.username,
        permissions: data.permissions,
      }),
    )
  } catch (error) {
    // Hết phiên trong lúc tải: RequireAuth sẽ chuyển về trang đăng nhập.
    if (isLoggedIn()) throw error
  }
}
