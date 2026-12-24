import { Navigate, Outlet, useLocation } from 'react-router'
import { isLoggedIn } from '../api'

/** Chặn các trang con khi chưa đăng nhập, ghi nhớ trang đang mở để quay lại. */
export function RequireAuth() {
  const location = useLocation()
  return isLoggedIn() ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />
}
