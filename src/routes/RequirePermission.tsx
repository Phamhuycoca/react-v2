import { Outlet } from 'react-router'
import Forbidden from '../pages/Forbidden'
import { useAppSelector } from '../store/hooks'
import { selectHasPermission } from '../store/userSlice'

interface RequirePermissionProps {
  permission: string
}

/** Chỉ hiện các trang con khi người dùng có quyền, ngược lại hiện trang 403. Đặt bên trong RequireAuth. */
export function RequirePermission({ permission }: RequirePermissionProps) {
  const allowed = useAppSelector((state) => selectHasPermission(state, permission))
  return allowed ? <Outlet /> : <Forbidden />
}
