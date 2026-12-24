// Mã trạng thái phải trùng với backend.
export type OrderStatus = 'pending' | 'confirmed' | 'shipping' | 'completed' | 'cancelled'

interface OrderStatusInfo {
  label: string
  color: string
  /** Các trạng thái được phép chuyển tới. */
  next: OrderStatus[]
}

export const ORDER_STATUS: Record<OrderStatus, OrderStatusInfo> = {
  pending: { label: 'Chờ xác nhận', color: 'gold', next: ['confirmed', 'cancelled'] },
  confirmed: { label: 'Đã xác nhận', color: 'blue', next: ['shipping', 'cancelled'] },
  shipping: { label: 'Đang giao', color: 'cyan', next: ['completed', 'cancelled'] },
  completed: { label: 'Hoàn thành', color: 'green', next: [] },
  cancelled: { label: 'Đã hủy', color: 'red', next: [] },
}

export const ORDER_STATUS_OPTIONS = Object.entries(ORDER_STATUS).map(([value, { label }]) => ({
  value,
  label,
}))
