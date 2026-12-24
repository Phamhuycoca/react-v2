import { LogoutOutlined } from '@ant-design/icons'
import { App, Button, Space, Typography } from 'antd'
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { finalize, switchMap } from 'rxjs'
import { logout } from '../../api'
import ThemeSwitch from '../../components/ThemeSwitch'
import { PERMISSIONS } from '../../constants/permissions'
import { useAppSelector, useHasPermission } from '../../store/hooks'
import { selectUser } from '../../store/userSlice'
import { useStyles } from './style'

export default function MainLayout() {
  const { styles, cx } = useStyles()
  const navigate = useNavigate()
  const user = useAppSelector(selectUser)
  const canViewUsers = useHasPermission(PERMISSIONS.usersView)
  const canViewCategories = useHasPermission(PERMISSIONS.categoriesView)
  const canViewProducts = useHasPermission(PERMISSIONS.productsView)
  const canViewOrders = useHasPermission(PERMISSIONS.ordersView)
  const { message } = App.useApp()
  const [loggingOut, setLoggingOut] = useState(false)

  const getLinkClass = ({ isActive }: { isActive: boolean }) =>
    cx(styles.link, isActive && styles.activeLink)

  const handleLogout = () => {
    setLoggingOut(true)
    logout()
      .pipe(
        switchMap(async () => navigate('/login', { replace: true })),
        finalize(() => setLoggingOut(false)),
      )
      .subscribe({
        error: () => message.error('Không thể đăng xuất lúc này. Vui lòng thử lại.'),
      })
  }

  return (
    <>
      <header className={styles.header}>
        <Space size="large">
          <Link to="/" className={styles.brand}>
            React App
          </Link>
          {canViewUsers && (
            <NavLink to="/users" className={getLinkClass}>
              Người dùng
            </NavLink>
          )}
          {canViewCategories && (
            <NavLink to="/categories" className={getLinkClass}>
              Danh mục
            </NavLink>
          )}
          {canViewProducts && (
            <NavLink to="/products" className={getLinkClass}>
              Sản phẩm
            </NavLink>
          )}
          {canViewOrders && (
            <NavLink to="/orders" className={getLinkClass}>
              Đơn hàng
            </NavLink>
          )}
        </Space>
        <Space>
          <Typography.Text>{user?.fullName}</Typography.Text>
          <ThemeSwitch />
          <Button
            type="text"
            icon={<LogoutOutlined />}
            loading={loggingOut}
            onClick={handleLogout}
          >
            Đăng xuất
          </Button>
        </Space>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
