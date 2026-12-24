import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons'
import { Alert, Button, Card, Popconfirm, Space, Table, type TableColumnsType } from 'antd'
import { getCategories, type Category } from '../../api'
import SearchInput from '../../components/SearchInput'
import { PERMISSIONS } from '../../constants/permissions'
import { useListPage, useModal, useSubmit } from '../../rx'
import { useHasPermission } from '../../store/hooks'
import { useListPageStyles } from '../../styles/listPage'
import { categoriesRefresh$, categoryModal, removeCategory } from './categoryActions'
import CategoryFormModal from './CategoryFormModal'

export default function Categories() {
  const { styles } = useListPageStyles()
  const { items, loading, error, pagination, search, changeSearch } = useListPage(
    getCategories,
    categoriesRefresh$,
  )
  const modal = useModal(categoryModal)
  const { submit } = useSubmit({ showError: 'message' })

  const canCreate = useHasPermission(PERMISSIONS.categoriesCreate)
  const canUpdate = useHasPermission(PERMISSIONS.categoriesUpdate)
  const canDelete = useHasPermission(PERMISSIONS.categoriesDelete)

  const columns: TableColumnsType<Category> = [
    { title: 'Tên danh mục', dataIndex: 'name' },
    { title: 'Mô tả', dataIndex: 'description' },
  ]

  if (canUpdate || canDelete) {
    columns.push({
      title: 'Thao tác',
      key: 'actions',
      width: 120,
      render: (_, category) => (
        <Space>
          {canUpdate && (
            <Button
              type="text"
              icon={<EditOutlined />}
              aria-label={`Sửa ${category.name}`}
              onClick={() => categoryModal.open({ category })}
            />
          )}
          {canDelete && (
            <Popconfirm
              title={`Xóa danh mục ${category.name}?`}
              okText="Xóa"
              okButtonProps={{ danger: true }}
              onConfirm={() => submit(removeCategory(category), 'Đã xóa danh mục')}
            >
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                aria-label={`Xóa ${category.name}`}
              />
            </Popconfirm>
          )}
        </Space>
      ),
    })
  }

  return (
    <div className={styles.container}>
      <Card title="Quản lý danh mục">
        <div className={styles.toolbar}>
          <SearchInput
            className={styles.search}
            placeholder="Tìm theo tên danh mục"
            value={search}
            onSearch={changeSearch}
          />
          {canCreate && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => categoryModal.open({})}>
              Thêm danh mục
            </Button>
          )}
        </div>
        {error && (
          <Alert
            className={styles.error}
            type="error"
            showIcon
            title={error}
            action={<Button onClick={() => categoriesRefresh$.next()}>Thử lại</Button>}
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
      {modal && <CategoryFormModal category={modal.category} />}
    </div>
  )
}
