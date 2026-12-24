import { Select } from 'antd'
import { getProducts, type Product } from '../../api'
import { useSearch } from '../../rx'
import { formatPrice } from '../../utils/format'

const searchProducts = (search: string) =>
  getProducts({ page: 1, pageSize: 20, search, filters: {} })

interface ProductSelectProps {
  onSelect: (product: Product) => void
}

/** Ô tìm và chọn sản phẩm, chọn xong tự xóa trắng để chọn tiếp. */
export default function ProductSelect({ onSelect }: ProductSelectProps) {
  const { data, loading, error, search } = useSearch(searchProducts)
  const products = data?.items ?? []

  const handleSelect = (id: Product['id'] | null) => {
    const product = products.find((item) => item.id === id)
    if (product) onSelect(product)
  }

  return (
    <Select<Product['id'] | null>
      value={null}
      onChange={handleSelect}
      showSearch={{ filterOption: false, onSearch: search }}
      // Ô nhập tự xóa trắng khi đóng, nên danh sách cũng phải trở về ban đầu.
      onOpenChange={(open) => {
        if (!open) search('')
      }}
      placeholder="Tìm theo mã hoặc tên để thêm sản phẩm"
      aria-label="Thêm sản phẩm vào đơn"
      loading={loading}
      notFoundContent={loading ? 'Đang tìm...' : (error ?? 'Không tìm thấy sản phẩm')}
      options={products.map((product) => ({
        value: product.id,
        disabled: product.quantity <= 0,
        label: `${product.code} - ${product.name} (${
          product.quantity > 0 ? formatPrice(product.price) : 'hết hàng'
        })`,
      }))}
      style={{ width: '100%' }}
    />
  )
}
