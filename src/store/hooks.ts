import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '.'
import { selectHasPermission } from './userSlice'

// Dùng hai hook này thay cho useDispatch và useSelector để có đủ kiểu dữ liệu.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()

/** Kiểm tra quyền của người đang đăng nhập, dùng để ẩn hoặc hiện nút. */
export const useHasPermission = (permission: string) =>
  useAppSelector((state) => selectHasPermission(state, permission))
