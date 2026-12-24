import {
  Alert,
  Button,
  Descriptions,
  Modal,
  Popconfirm,
  Spin,
  Table,
  type TableColumnsType,
} from 'antd'
import { getOrder, type Order, type OrderLine } from '../../api'
import { ORDER_STATUS, type OrderStatus } from '../../constants/orderStatus'
import { PERMISSIONS } from '../../constants/permissions'
import { useLoad, useSubmit } from '../../rx'
import { useHasPermission } from '../../store/hooks'
import { useListPageStyles } from '../../styles/listPage'
import { formatDateTime, formatNumber, formatPrice } from '../../utils/format'
import { changeOrderStatus, orderDetailModal, ordersRefresh$ } from './orderActions'
import OrderStatusTag from './OrderStatusTag'

const columns: TableColumnsType<OrderLine> = [
  { title: 'Sản phẩm', dataIndex: 'productName' },
  { title: 'Đơn giá', dataIndex: 'price', align: 'right', render: formatPrice },
  { title: 'Số lượng', dataIndex: 'quantity', align: 'right', render: formatNumber },
  {
    title: 'Thành tiền',
    key: 'amount',
    align: 'right',
    render: (_, line) => formatPrice(line.price * line.quantity),
  },
]

export default function OrderDetailModal({ id }: { id: Order['id'] }) {
  const { styles } = useListPageStyles()
  const canUpdate = useHasPermission(PERMISSIONS.ordersUpdate)
  const { data: order, loading, error } = useLoad(getOrder, id, ordersRefresh$)
  const { submit, submitting } = useSubmit({ showError: 'message' })

  const handleChangeStatus = (status: OrderStatus) =>
    submit(changeOrderStatus(id, status), `Đã chuyển sang "${ORDER_STATUS[status].label}"`)

  // Chờ tải lại xong mới cho bấm tiếp, tránh chuyển từ trạng thái đã cũ.
  const busy = submitting || loading || Boolean(error)
  const nextStatuses = (canUpdate && order && ORDER_STATUS[order.status]?.next) || []

  return (
    <Modal
      open
      width={760}
      title={order ? `Đơn hàng ${order.code}` : 'Đơn hàng'}
      onCancel={orderDetailModal.close}
      footer={[
        ...nextStatuses.map((status) =>
          status === 'cancelled' ? (
            <Popconfirm
              key={status}
              title="Hủy đơn hàng này?"
              okText="Hủy đơn"
              cancelText="Không"
              okButtonProps={{ danger: true }}
              onConfirm={() => handleChangeStatus(status)}
            >
              <Button danger disabled={busy}>
                Hủy đơn hàng
              </Button>
            </Popconfirm>
          ) : (
            <Button
              key={status}
              type="primary"
              disabled={busy}
              onClick={() => handleChangeStatus(status)}
            >
              Chuyển sang: {ORDER_STATUS[status].label}
            </Button>
          ),
        ),
        <Button key="close" onClick={orderDetailModal.close}>
          Đóng
        </Button>,
      ]}
    >
      {error && (
        <Alert
          className={styles.error}
          type="error"
          showIcon
          title={error}
          action={<Button onClick={() => ordersRefresh$.next()}>Thử lại</Button>}
        />
      )}
      <Spin spinning={loading}>
        {order && (
          <>
            <Descriptions
              className={styles.section}
              column={{ xs: 1, sm: 2 }}
              items={[
                { key: 'name', label: 'Khách hàng', children: order.customerName },
                { key: 'phone', label: 'Số điện thoại', children: order.customerPhone },
                { key: 'created', label: 'Ngày tạo', children: formatDateTime(order.createdAt) },
                {
                  key: 'status',
                  label: 'Trạng thái',
                  children: <OrderStatusTag status={order.status} />,
                },
                { key: 'total', label: 'Tổng tiền', children: formatPrice(order.total) },
                { key: 'note', label: 'Ghi chú', children: order.note || 'Không có' },
              ]}
            />
            <Table
              rowKey="productId"
              columns={columns}
              dataSource={order.lines}
              pagination={false}
              size="small"
              scroll={{ x: 'max-content' }}
            />
          </>
        )}
      </Spin>
    </Modal>
  )
}
