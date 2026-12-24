import { EyeOutlined, PlusOutlined } from '@ant-design/icons'
import { Alert, Button, Card, Select, Table, type TableColumnsType } from 'antd'
import { getOrders, type OrderSummary } from '../../api'
import SearchInput from '../../components/SearchInput'
import { ORDER_STATUS_OPTIONS, type OrderStatus } from '../../constants/orderStatus'
import { PERMISSIONS } from '../../constants/permissions'
import { useListPage, useModal } from '../../rx'
import { useHasPermission } from '../../store/hooks'
import { useListPageStyles } from '../../styles/listPage'
import { formatDateTime, formatPrice } from '../../utils/format'
import CreateOrderModal from './CreateOrderModal'
import { createOrderModal, orderDetailModal, ordersRefresh$ } from './orderActions'
import OrderDetailModal from './OrderDetailModal'
import OrderStatusTag from './OrderStatusTag'

const FILTER_KEYS = ['status']

const columns: TableColumnsType<OrderSummary> = [
  { title: 'Mã đơn', dataIndex: 'code' },
  { title: 'Khách hàng', dataIndex: 'customerName' },
  { title: 'Số điện thoại', dataIndex: 'customerPhone' },
  { title: 'Tổng tiền', dataIndex: 'total', align: 'right', render: formatPrice },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    render: (status: OrderStatus) => <OrderStatusTag status={status} />,
  },
  { title: 'Ngày tạo', dataIndex: 'createdAt', render: formatDateTime },
  {
    title: 'Thao tác',
    key: 'actions',
    width: 100,
    render: (_, order) => (
      <Button
        type="text"
        icon={<EyeOutlined />}
        aria-label={`Xem ${order.code}`}
        onClick={() => orderDetailModal.open({ id: order.id })}
      />
    ),
  },
]

export default function Orders() {
  const { styles } = useListPageStyles()
  const { items, loading, error, pagination, search, changeSearch, filters, changeFilter } =
    useListPage(getOrders, ordersRefresh$, FILTER_KEYS)
  const createModal = useModal(createOrderModal)
  const detailModal = useModal(orderDetailModal)
  const canCreate = useHasPermission(PERMISSIONS.ordersCreate)

  return (
    <div className={styles.container}>
      <Card title="Quản lý đơn hàng">
        <div className={styles.toolbar}>
          <div className={styles.filters}>
            <SearchInput
              className={styles.search}
              placeholder="Tìm theo mã đơn, tên hoặc số điện thoại"
              value={search}
              onSearch={changeSearch}
            />
            <Select
              className={styles.select}
              placeholder="Mọi trạng thái"
              aria-label="Lọc theo trạng thái"
              allowClear
              options={ORDER_STATUS_OPTIONS}
              value={filters.status}
              onChange={(status?: string) => changeFilter('status', status)}
            />
          </div>
          {canCreate && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => createOrderModal.open({})}
            >
              Tạo đơn hàng
            </Button>
          )}
        </div>
        {error && (
          <Alert
            className={styles.error}
            type="error"
            showIcon
            title={error}
            action={<Button onClick={() => ordersRefresh$.next()}>Thử lại</Button>}
          />
        )}
        <Table
          rowKey="id"
          columns={columns}
          dataSource={items}
          loading={loading}
          scroll={{ x: 'max-content' }}
          pagination={pagination}
        />
      </Card>
      {createModal && <CreateOrderModal />}
      {detailModal && <OrderDetailModal key={detailModal.id} id={detailModal.id} />}
    </div>
  )
}
