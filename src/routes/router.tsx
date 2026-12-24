import type { ComponentType } from 'react'
import { createBrowserRouter } from 'react-router'
import { loadCurrentUser, onSessionExpired, restoreSession } from '../api'
import PageError from '../components/PageError'
import PageLoading from '../components/PageLoading'
import { PERMISSIONS } from '../constants/permissions'
import MainLayout from '../layouts/MainLayout'
import RootLayout from '../layouts/RootLayout'
import { RequireAuth } from './RequireAuth'
import { RequirePermission } from './RequirePermission'

/** Tách trang thành file JS riêng, chỉ tải khi người dùng mở trang đó. */
const lazyPage = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
})

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    HydrateFallback: PageLoading,
    ErrorBoundary: PageError,
    children: [
      {
        path: '/login',
        // Không khôi phục được phiên thì vẫn hiện form đăng nhập.
        loader: () => restoreSession().catch(() => null),
        lazy: lazyPage(() => import('../pages/Login')),
      },
      {
        // Lỗi mạng hoặc 5xx sẽ hiện PageError thay vì bắt đăng nhập lại.
        loader: async () => {
          await restoreSession()
          await loadCurrentUser()
          return null
        },
        element: <RequireAuth />,
        children: [
          {
            element: <MainLayout />,
            // Thêm các trang cần đăng nhập tại đây. Trang cần thêm quyền thì bọc trong RequirePermission.
            children: [
              { path: '/', lazy: lazyPage(() => import('../pages/Home')) },
              {
                element: <RequirePermission permission={PERMISSIONS.usersView} />,
                children: [{ path: '/users', lazy: lazyPage(() => import('../pages/Users')) }],
              },
              {
                element: <RequirePermission permission={PERMISSIONS.categoriesView} />,
                children: [
                  { path: '/categories', lazy: lazyPage(() => import('../pages/Categories')) },
                ],
              },
              {
                element: <RequirePermission permission={PERMISSIONS.productsView} />,
                children: [{ path: '/products', lazy: lazyPage(() => import('../pages/Products')) }],
              },
              {
                element: <RequirePermission permission={PERMISSIONS.ordersView} />,
                children: [{ path: '/orders', lazy: lazyPage(() => import('../pages/Orders')) }],
              },
            ],
          },
        ],
      },
      { path: '*', lazy: lazyPage(() => import('../pages/NotFound')) },
    ],
  },
])

onSessionExpired(() => {
  const from = router.state.location
  if (from.pathname !== '/login') {
    void router.navigate('/login', { replace: true, state: { from } })
  }
})
