import { Subject } from 'rxjs'
import {
  createProduct,
  deleteProduct,
  updateProduct,
  type Product,
  type ProductInput,
} from '../../api'
import { createModal, refreshAfter } from '../../rx'

/** Modal thêm/sửa: open({}) để thêm mới, open({ product }) để sửa. */
export const productModal = createModal<{ product?: Product }>()

/** Gọi productsRefresh$.next() để tải lại danh sách sản phẩm. */
export const productsRefresh$ = new Subject<void>()

/** Lưu xong thì đóng modal và làm mới danh sách. */
export const saveProduct = (values: ProductInput, product?: Product) =>
  (product ? updateProduct(product.id, values) : createProduct(values)).pipe(
    refreshAfter(productsRefresh$, productModal),
  )

/** Xóa xong thì làm mới danh sách. */
export const removeProduct = (product: Product) =>
  deleteProduct(product.id).pipe(refreshAfter(productsRefresh$))
