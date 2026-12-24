import { DeleteOutlined } from '@ant-design/icons'
import {
  Alert,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Table,
  Typography,
  type TableColumnsType,
} from 'antd'
import { useState } from 'react'
import type { CreateOrderInput, Product } from '../../api'
import { useSubmit } from '../../rx'
import { useListPageStyles } from '../../styles/listPage'
import { formatPrice } from '../../utils/format'
import { createOrderModal, submitOrder } from './orderActions'
import ProductSelect from './ProductSelect'

interface CartLine {
  product: Product
  quantity: number
}

type CustomerValues = Omit<CreateOrderInput, 'lines'>

export default function CreateOrderModal() {
  const { styles } = useListPageStyles()
  const [lines, setLines] = useState<CartLine[]>([])
  const { submit, submitting, error, setError } = useSubmit()

  const total = lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0)

  // Chọn lại sản phẩm đã có thì tăng số lượng, không vượt quá tồn kho.
  const addProduct = (product: Product) => {
    setError(undefined)
    setLines((prev) =>
      prev.some((line) => line.product.id === product.id)
        ? prev.map((line) =>
            line.product.id === product.id
              ? { product, quantity: Math.min(line.quantity + 1, product.quantity) }
              : line,
          )
        : [...prev, { product, quantity: 1 }],
    )
  }

  const changeQuantity = (id: Product['id'], quantity: number) =>
    setLines((prev) =>
      prev.map((line) => (line.product.id === id ? { ...line, quantity } : line)),
    )

  const removeLine = (id: Product['id']) =>
    setLines((prev) => prev.filter((line) => line.product.id !== id))

  const handleSubmit = (values: CustomerValues) => {
    if (lines.length === 0) {
      setError('Vui lòng thêm ít nhất một sản phẩm.')
      return
    }
    submit(
      submitOrder({
        ...values,
        lines: lines.map(({ product, quantity }) => ({ productId: product.id, quantity })),
      }),
      'Đã tạo đơn hàng',
    )
  }

  const columns: TableColumnsType<CartLine> = [
    { title: 'Sản phẩm', dataIndex: ['product', 'name'] },
    {
      title: 'Đơn giá',
      dataIndex: ['product', 'price'],
      align: 'right',
      render: (price: number) => formatPrice(price),
    },
    {
      title: 'Số lượng',
      key: 'quantity',
      width: 110,
      render: (_, { product, quantity }) => (
        <InputNumber<number>
          min={1}
          max={product.quantity}
          precision={0}
          value={quantity}
          onChange={(value) => changeQuantity(product.id, value ?? 1)}
          aria-label={`Số lượng ${product.code}`}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'Thành tiền',
      key: 'amount',
      align: 'right',
      render: (_, { product, quantity }) => formatPrice(product.price * quantity),
    },
    {
      key: 'remove',
      width: 56,
      render: (_, { product }) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          aria-label={`Bỏ ${product.code}`}
          onClick={() => removeLine(product.id)}
        />
      ),
    },
  ]

  return (
    <Modal
      open
      width={760}
      title="Tạo đơn hàng"
      okText="Tạo đơn"
      okButtonProps={{ htmlType: 'submit' }}
      confirmLoading={submitting}
      cancelButtonProps={{ disabled: submitting }}
      closable={!submitting}
      mask={{ closable: false }}
      keyboard={!submitting}
      onCancel={createOrderModal.close}
      modalRender={(content) => (
        <Form<CustomerValues>
          layout="vertical"
          initialValues={{ note: '' }}
          onFinish={handleSubmit}
        >
          {content}
        </Form>
      )}
    >
      {error && <Alert className={styles.error} type="error" showIcon title={error} />}
      <Form.Item
        name="customerName"
        label="Tên khách hàng"
        rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập tên khách hàng' }]}
      >
        <Input autoComplete="off" />
      </Form.Item>
      <Form.Item
        name="customerPhone"
        label="Số điện thoại"
        rules={[
          { required: true, message: 'Vui lòng nhập số điện thoại' },
          { pattern: /^(0|\+84)\d{9,10}$/, message: 'Số điện thoại không hợp lệ' },
        ]}
      >
        <Input autoComplete="off" />
      </Form.Item>
      <Form.Item name="note" label="Ghi chú">
        <Input.TextArea rows={2} />
      </Form.Item>
      <div className={styles.section}>
        <ProductSelect onSelect={addProduct} />
      </div>
      <Table
        rowKey={(line) => line.product.id}
        columns={columns}
        dataSource={lines}
        pagination={false}
        size="small"
        scroll={{ x: 'max-content' }}
        locale={{ emptyText: 'Chưa có sản phẩm' }}
        footer={() => (
          <Typography.Text strong>Tổng tạm tính: {formatPrice(total)}</Typography.Text>
        )}
      />
    </Modal>
  )
}
