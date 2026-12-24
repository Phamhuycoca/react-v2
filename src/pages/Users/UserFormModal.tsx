import { Alert, Form, Input, Modal, Select } from 'antd'
import type { CreateUserInput, ManagedUser } from '../../api'
import { PERMISSION_OPTIONS } from '../../constants/permissions'
import { useSubmit } from '../../rx'
import { useListPageStyles } from '../../styles/listPage'
import { saveUser, userModal } from './userActions'

interface UserFormModalProps {
  /** Người dùng cần sửa, bỏ trống khi thêm mới. */
  user?: ManagedUser
}

export default function UserFormModal({ user }: UserFormModalProps) {
  const { styles } = useListPageStyles()
  const { submit, submitting, error } = useSubmit()

  const handleSubmit = (values: CreateUserInput) =>
    submit(saveUser(values, user), user ? 'Đã cập nhật người dùng' : 'Đã thêm người dùng')

  return (
    <Modal
      open
      title={user ? `Sửa người dùng ${user.username}` : 'Thêm người dùng'}
      okText="Lưu"
      okButtonProps={{ htmlType: 'submit' }}
      confirmLoading={submitting}
      cancelButtonProps={{ disabled: submitting }}
      closable={!submitting}
      mask={{ closable: false }}
      keyboard={!submitting}
      onCancel={userModal.close}
      modalRender={(content) => (
        <Form<CreateUserInput>
          layout="vertical"
          initialValues={user ?? { permissions: [] }}
          onFinish={handleSubmit}
        >
          {content}
        </Form>
      )}
    >
      {error && <Alert className={styles.error} type="error" showIcon title={error} />}
      {!user && (
        <>
          <Form.Item
            name="username"
            label="Tên đăng nhập"
            rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập tên đăng nhập' }]}
          >
            <Input autoComplete="off" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Mật khẩu"
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
        </>
      )}
      <Form.Item
        name="fullName"
        label="Họ tên"
        rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập họ tên' }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="email"
        label="Email"
        rules={[
          { required: true, message: 'Vui lòng nhập email' },
          { type: 'email', message: 'Email không hợp lệ' },
        ]}
      >
        <Input />
      </Form.Item>
      <Form.Item name="permissions" label="Quyền">
        <Select mode="multiple" options={PERMISSION_OPTIONS} placeholder="Chọn quyền" />
      </Form.Item>
    </Modal>
  )
}
