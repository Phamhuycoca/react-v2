import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons'
import {
  Alert,
  Button,
  Card,
  Popconfirm,
  Space,
  Table,
  Tag,
  type TableColumnsType,
} from 'antd'
import { getUsers, type ManagedUser } from '../../api'
import SearchInput from '../../components/SearchInput'
import { PERMISSION_OPTIONS, PERMISSIONS } from '../../constants/permissions'
import { useListPage, useModal, useSubmit } from '../../rx'
import { useAppSelector, useHasPermission } from '../../store/hooks'
import { selectUser } from '../../store/userSlice'
import { useListPageStyles } from '../../styles/listPage'
import { removeUser, userModal, usersRefresh$ } from './userActions'
import UserFormModal from './UserFormModal'

const getPermissionLabel = (permission: string) =>
  PERMISSION_OPTIONS.find((option) => option.value === permission)?.label ?? permission

export default function Users() {
  const { styles } = useListPageStyles()
  const { submit } = useSubmit({ showError: 'message' })
  const { items, loading, error, pagination, search, changeSearch } = useListPage(
    getUsers,
    usersRefresh$,
  )
  const modal = useModal(userModal)

  const currentUser = useAppSelector(selectUser)
  const canCreate = useHasPermission(PERMISSIONS.usersCreate)
  const canUpdate = useHasPermission(PERMISSIONS.usersUpdate)
  const canDelete = useHasPermission(PERMISSIONS.usersDelete)

  const columns: TableColumnsType<ManagedUser> = [
    { title: 'Tên đăng nhập', dataIndex: 'username' },
    { title: 'Họ tên', dataIndex: 'fullName' },
    { title: 'Email', dataIndex: 'email' },
    {
      title: 'Quyền',
      dataIndex: 'permissions',
      render: (permissions: string[]) => (
        <Space size={4} wrap>
          {permissions.map((permission) => (
            <Tag key={permission}>{getPermissionLabel(permission)}</Tag>
          ))}
        </Space>
      ),
    },
  ]

  if (canUpdate || canDelete) {
    columns.push({
      title: 'Thao tác',
      key: 'actions',
      width: 120,
      render: (_, user) => (
        <Space>
          {canUpdate && (
            <Button
              type="text"
              icon={<EditOutlined />}
              aria-label={`Sửa ${user.username}`}
              onClick={() => userModal.open({ user })}
            />
          )}
          {/* Không cho tự xóa tài khoản đang đăng nhập. */}
          {canDelete && user.id !== currentUser?.id && (
            <Popconfirm
              title={`Xóa người dùng ${user.username}?`}
              okText="Xóa"
              okButtonProps={{ danger: true }}
              onConfirm={() => submit(removeUser(user), 'Đã xóa người dùng')}
            >
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                aria-label={`Xóa ${user.username}`}
              />
            </Popconfirm>
          )}
        </Space>
      ),
    })
  }

  return (
    <div className={styles.container}>
      <Card title="Quản lý người dùng">
        <div className={styles.toolbar}>
          <SearchInput
            className={styles.search}
            placeholder="Tìm theo tên hoặc email"
            value={search}
            onSearch={changeSearch}
          />
          {canCreate && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => userModal.open({})}>
              Thêm người dùng
            </Button>
          )}
        </div>
        {error && (
          <Alert
            className={styles.error}
            type="error"
            showIcon
            title={error}
            action={<Button onClick={() => usersRefresh$.next()}>Thử lại</Button>}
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
      {modal && <UserFormModal user={modal.user} />}
    </div>
  )
}
