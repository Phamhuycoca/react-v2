// Mã quyền phải trùng với backend.
export const PERMISSIONS = {
  usersView: 'users.view',
  usersCreate: 'users.create',
  usersUpdate: 'users.update',
  usersDelete: 'users.delete',
  productsView: 'products.view',
  productsCreate: 'products.create',
  productsUpdate: 'products.update',
  productsDelete: 'products.delete',
  ordersView: 'orders.view',
  ordersCreate: 'orders.create',
  ordersUpdate: 'orders.update',
} as const

export const PERMISSION_OPTIONS = [
  { value: PERMISSIONS.usersView, label: 'Xem người dùng' },
  { value: PERMISSIONS.usersCreate, label: 'Thêm người dùng' },
  { value: PERMISSIONS.usersUpdate, label: 'Sửa người dùng' },
  { value: PERMISSIONS.usersDelete, label: 'Xóa người dùng' },
  { value: PERMISSIONS.productsView, label: 'Xem sản phẩm' },
  { value: PERMISSIONS.productsCreate, label: 'Thêm sản phẩm' },
  { value: PERMISSIONS.productsUpdate, label: 'Sửa sản phẩm' },
  { value: PERMISSIONS.productsDelete, label: 'Xóa sản phẩm' },
  { value: PERMISSIONS.ordersView, label: 'Xem đơn hàng' },
  { value: PERMISSIONS.ordersCreate, label: 'Tạo đơn hàng' },
  { value: PERMISSIONS.ordersUpdate, label: 'Cập nhật đơn hàng' },
]
