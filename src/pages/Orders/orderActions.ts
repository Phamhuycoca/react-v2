import { Subject } from 'rxjs'
import { createOrder, updateOrderStatus, type CreateOrderInput, type Order } from '../../api'
import type { OrderStatus } from '../../constants/orderStatus'
import { createModal, refreshAfter } from '../../rx'

/** Modal tạo đơn: open({}). */
export const createOrderModal = createModal<object>()

/** Modal chi tiết đơn: open({ id }). */
export const orderDetailModal = createModal<{ id: Order['id'] }>()

/** Gọi ordersRefresh$.next() để tải lại danh sách và chi tiết đơn đang mở. */
export const ordersRefresh$ = new Subject<void>()

/** Tạo xong thì đóng modal và làm mới danh sách. */
export const submitOrder = (input: CreateOrderInput) =>
  createOrder(input).pipe(refreshAfter(ordersRefresh$, createOrderModal))

/** Đổi trạng thái xong thì làm mới danh sách và chi tiết. */
export const changeOrderStatus = (id: Order['id'], status: OrderStatus) =>
  updateOrderStatus(id, status).pipe(refreshAfter(ordersRefresh$))
