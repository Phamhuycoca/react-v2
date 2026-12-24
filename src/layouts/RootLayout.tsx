import { Outlet } from 'react-router'
import NavigationProgress from '../components/NavigationProgress'

/** Khung ngoài cùng, áp dụng cho mọi trang kể cả đăng nhập. */
export default function RootLayout() {
  return (
    <>
      <NavigationProgress />
      <Outlet />
    </>
  )
}
