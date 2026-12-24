import { Tag } from 'antd'
import { ORDER_STATUS, type OrderStatus } from '../../constants/orderStatus'

export default function OrderStatusTag({ status }: { status: OrderStatus }) {
  // Backend có thể trả trạng thái mới mà giao diện chưa khai báo.
  const info = ORDER_STATUS[status] as (typeof ORDER_STATUS)[OrderStatus] | undefined
  return <Tag color={info?.color}>{info?.label ?? status}</Tag>
}
