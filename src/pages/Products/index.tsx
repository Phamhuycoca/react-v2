import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons'
import { Alert, Button, Card, Popconfirm, Space, Table, type TableColumnsType } from 'antd'
import { getProducts, type Product } from '../../api'
import SearchInput from '../../components/SearchInput'
import { PERMISSIONS } from '../../constants/permissions'
import { useListPage, useModal, useSubmit } from '../../rx'
import { useHasPermission } from '../../store/hooks'
import { useListPageStyles } from '../../styles/listPage'
import { formatNumber, formatPrice } from '../../utils/format'
import { productModal, productsRefresh$, removeProduct } from './productActions'
import ProductFormModal from './ProductFormModal'

export default function Products() {
  const { styles } = useListPageStyles()
  const { submit } = useSubmit({ showError: 'message' })
  const { items, loading, error, pagination, search, changeSearch } = useListPage(
    getProducts,
    productsRefresh$,
  )
  const modal = useModal(productModal)

  const canCreate = useHasPermission(PERMISSIONS.productsCreate)
  const canUpdate = useHasPermission(PERMISSIONS.productsUpdate)
  const canDelete = useHasPermission(PERMISSIONS.productsDelete)

  const columns: TableColumnsType<Product> = [
    { title: 'Mã', dataIndex: 'code' },
    { title: 'Tên sản phẩm', dataIndex: 'name' },
    {
      title: 'Giá bán',
      dataIndex: 'price',
      align: 'right',
      render: formatPrice,
    },
    {
      title: 'Tồn kho',
      dataIndex: 'quantity',
      align: 'right',
      render: formatNumber,
    },
  ]

  if (canUpdate || canDelete) {
    columns.push({
      title: 'Thao tác',
      key: 'actions',
      width: 120,
      render: (_, product) => (
        <Space>
          {canUpdate && (
            <Button
              type="text"
              icon={<EditOutlined />}
              aria-label={`Sửa ${product.code}`}
              onClick={() => productModal.open({ product })}
            />
          )}
          {canDelete && (
            <Popconfirm
              title={`Xóa sản phẩm ${product.name}?`}
              okText="Xóa"
              okButtonProps={{ danger: true }}
              onConfirm={() => submit(removeProduct(product), 'Đã xóa sản phẩm')}
            >
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                aria-label={`Xóa ${product.code}`}
              />
            </Popconfirm>
          )}
        </Space>
      ),
    })
  }

  return (
    <div className={styles.container}>
      <Card title="Quản lý sản phẩm">
        <div className={styles.toolbar}>
          <SearchInput
            className={styles.search}
            placeholder="Tìm theo mã hoặc tên"
            value={search}
            onSearch={changeSearch}
          />
          {canCreate && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => productModal.open({})}>
              Thêm sản phẩm
            </Button>
          )}
        </div>
        {error && (
          <Alert
            className={styles.error}
            type="error"
            showIcon
            title={error}
            action={<Button onClick={() => productsRefresh$.next()}>Thử lại</Button>}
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
      {modal && <ProductFormModal product={modal.product} />}
    </div>
  )
}
