import { store } from '../store'
import { accessTokenChanged, selectAccessToken } from '../store/authSlice'

// Token nằm trong Redux, tức là chỉ trong bộ nhớ. Không dùng redux-persist cho auth vì sẽ ghi
// token xuống localStorage. Tải lại trang thì lấy lại bằng cookie refresh token.
export const getAccessToken = () => selectAccessToken(store.getState())

export function setAccessToken(token: string | null) {
  store.dispatch(accessTokenChanged(token))
}
