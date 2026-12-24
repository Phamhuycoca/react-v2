import { Alert, Form, Input, InputNumber, Modal } from 'antd'
import type { Product, ProductInput } from '../../api'
import { useSubmit } from '../../rx'
import { useListPageStyles } from '../../styles/listPage'
import { productModal, saveProduct } from './productActions'

// Hiện 1500000 thành 1.500.000 trong ô nhập, và chỉ giữ chữ số khi đọc lại.
const formatThousands = (value?: number | string) =>
  String(value ?? '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')
// Giữ chuỗi rỗng để xóa trắng ô không biến thành số 0. InputNumber tự đổi chuỗi sang số.
const parseThousands = (value?: string) => (value ?? '').replace(/\D/g, '') as unknown as number

interface ProductFormModalProps {
  /** Sản phẩm cần sửa, bỏ trống khi thêm mới. */
  product?: Product
}

export default function ProductFormModal({ product }: ProductFormModalProps) {
  const { styles } = useListPageStyles()
  const { submit, submitting, error } = useSubmit()

  const handleSubmit = (values: ProductInput) =>
    submit(saveProduct(values, product), product ? 'Đã cập nhật sản phẩm' : 'Đã thêm sản phẩm')

  return (
    <Modal
      open
      title={product ? `Sửa sản phẩm ${product.code}` : 'Thêm sản phẩm'}
      okText="Lưu"
      okButtonProps={{ htmlType: 'submit' }}
      confirmLoading={submitting}
      cancelButtonProps={{ disabled: submitting }}
      closable={!submitting}
      mask={{ closable: false }}
      keyboard={!submitting}
      onCancel={productModal.close}
      modalRender={(content) => (
        <Form<ProductInput>
          layout="vertical"
          initialValues={product ?? { quantity: 0, description: '' }}
          onFinish={handleSubmit}
        >
          {content}
        </Form>
      )}
    >
      {error && <Alert className={styles.error} type="error" showIcon title={error} />}
      <Form.Item
        name="code"
        label="Mã sản phẩm"
        rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập mã sản phẩm' }]}
      >
        <Input autoComplete="off" />
      </Form.Item>
      <Form.Item
        name="name"
        label="Tên sản phẩm"
        rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập tên sản phẩm' }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="price"
        label="Giá bán"
        rules={[{ required: true, message: 'Vui lòng nhập giá bán' }]}
      >
        <InputNumber<number>
          min={0}
          precision={0}
          formatter={formatThousands}
          parser={parseThousands}
          suffix="đ"
          style={{ width: '100%' }}
        />
      </Form.Item>
      <Form.Item
        name="quantity"
        label="Tồn kho"
        rules={[{ required: true, message: 'Vui lòng nhập số lượng tồn kho' }]}
      >
        <InputNumber<number>
          min={0}
          precision={0}
          formatter={formatThousands}
          parser={parseThousands}
          style={{ width: '100%' }}
        />
      </Form.Item>
      <Form.Item name="description" label="Mô tả">
        <Input.TextArea rows={3} />
      </Form.Item>
    </Modal>
  )
}
