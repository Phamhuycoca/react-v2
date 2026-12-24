import { map, type Observable } from 'rxjs'
import type { OrderStatus } from '../constants/orderStatus'
import { api } from './http'
import { toListParams, type ListPage, type ListQuery } from './list'

// Sửa đường dẫn, kiểu dữ liệu và phần chuyển đổi bên dưới cho khớp với backend.
const ORDERS_URL = '/orders'

export interface OrderSummary {
  id: string | number
  code: string
  customerName: string
  customerPhone: string
  /** Tổng tiền, đơn vị đồng. */
  total: number
  status: OrderStatus
  createdAt: string
}

export interface OrderLine {
  productId: string | number
  productName: string
  /** Giá tại thời điểm đặt hàng. */
  price: number
  quantity: number
}

export interface Order extends OrderSummary {
  note: string
  lines: OrderLine[]
}

export interface CreateOrderInput {
  customerName: string
  customerPhone: string
  note: string
  lines: Pick<OrderLine, 'productId' | 'quantity'>[]
}

interface OrderSummaryResponse {
  id: string | number
  code: string
  customer_name: string
  customer_phone: string
  total: number
  status: OrderStatus
  created_at: string
}

interface OrderResponse extends OrderSummaryResponse {
  note: string | null
  items: { product_id: string | number; product_name: string; price: number; quantity: number }[]
}

const toSummary = (data: OrderSummaryResponse): OrderSummary => ({
  id: data.id,
  code: data.code,
  customerName: data.customer_name,
  customerPhone: data.customer_phone,
  total: data.total,
  status: data.status,
  createdAt: data.created_at,
})

const toOrder = (data: OrderResponse): Order => ({
  ...toSummary(data),
  note: data.note ?? '',
  lines: data.items.map((item) => ({
    productId: item.product_id,
    productName: item.product_name,
    price: item.price,
    quantity: item.quantity,
  })),
})

const getOrderUrl = (id: Order['id']) => `${ORDERS_URL}/${encodeURIComponent(id)}`

export const getOrders = (query: ListQuery): Observable<ListPage<OrderSummary>> =>
  api
    .get<ListPage<OrderSummaryResponse>>(ORDERS_URL, { params: toListParams(query) })
    .pipe(map((data) => ({ items: data.items.map(toSummary), total: data.total })))

export const getOrder = (id: Order['id']) =>
  api.get<OrderResponse>(getOrderUrl(id)).pipe(map(toOrder))

/** Chỉ gửi mã sản phẩm và số lượng, giá và tổng tiền do backend tính. */
export const createOrder = (input: CreateOrderInput) =>
  api.post<unknown>(ORDERS_URL, {
    customer_name: input.customerName,
    customer_phone: input.customerPhone,
    note: input.note,
    items: input.lines.map(({ productId, quantity }) => ({ product_id: productId, quantity })),
  })

export const updateOrderStatus = (id: Order['id'], status: OrderStatus) =>
  api.patch<unknown>(`${getOrderUrl(id)}/status`, { status })
