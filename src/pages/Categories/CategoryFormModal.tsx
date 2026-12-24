import { Alert, Form, Input, Modal } from 'antd'
import type { Category, CategoryInput } from '../../api'
import { useSubmit } from '../../rx'
import { useListPageStyles } from '../../styles/listPage'
import { categoryModal, saveCategory } from './categoryActions'

interface CategoryFormModalProps {
  /** Danh mục cần sửa, bỏ trống khi thêm mới. */
  category?: Category
}

export default function CategoryFormModal({ category }: CategoryFormModalProps) {
  const { styles } = useListPageStyles()
  const { submit, submitting, error } = useSubmit()

  const handleSubmit = (values: CategoryInput) =>
    submit(saveCategory(values, category), category ? 'Đã cập nhật danh mục' : 'Đã thêm danh mục')

  return (
    <Modal
      open
      title={category ? `Sửa danh mục ${category.name}` : 'Thêm danh mục'}
      okText="Lưu"
      okButtonProps={{ htmlType: 'submit' }}
      confirmLoading={submitting}
      cancelButtonProps={{ disabled: submitting }}
      closable={!submitting}
      mask={{ closable: false }}
      keyboard={!submitting}
      onCancel={categoryModal.close}
      modalRender={(content) => (
        <Form<CategoryInput>
          layout="vertical"
          initialValues={category ?? { description: '' }}
          onFinish={handleSubmit}
        >
          {content}
        </Form>
      )}
    >
      {error && <Alert className={styles.error} type="error" showIcon title={error} />}
      <Form.Item
        name="name"
        label="Tên danh mục"
        rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập tên danh mục' }]}
      >
        <Input autoComplete="off" />
      </Form.Item>
      <Form.Item name="description" label="Mô tả">
        <Input.TextArea rows={3} />
      </Form.Item>
    </Modal>
  )
}
