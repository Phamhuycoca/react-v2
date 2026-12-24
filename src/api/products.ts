import { map, type Observable } from 'rxjs'
import { api } from './http'
import { toListParams, type ListPage, type ListQuery } from './list'

// Sửa đường dẫn, kiểu dữ liệu và phần chuyển đổi bên dưới cho khớp với backend.
const PRODUCTS_URL = '/products'

export interface Product {
  id: string | number
  code: string
  name: string
  /** Giá bán, đơn vị đồng. */
  price: number
  /** Số lượng tồn kho. */
  quantity: number
  description: string
}

export type ProductInput = Omit<Product, 'id'>

type ProductResponse = Omit<Product, 'description'> & { description: string | null }

const toProduct = (data: ProductResponse): Product => ({
  id: data.id,
  code: data.code,
  name: data.name,
  price: data.price,
  quantity: data.quantity,
  description: data.description ?? '',
})

const toBody = ({ code, name, price, quantity, description }: ProductInput) => ({
  code,
  name,
  price,
  quantity,
  description,
})

export const getProducts = (query: ListQuery): Observable<ListPage<Product>> =>
  api
    .get<ListPage<ProductResponse>>(PRODUCTS_URL, { params: toListParams(query) })
    .pipe(map((data) => ({ items: data.items.map(toProduct), total: data.total })))

export const createProduct = (input: ProductInput) =>
  api.post<unknown>(PRODUCTS_URL, toBody(input))

export const updateProduct = (id: Product['id'], input: ProductInput) =>
  api.put<unknown>(`${PRODUCTS_URL}/${encodeURIComponent(id)}`, toBody(input))

export const deleteProduct = (id: Product['id']) =>
  api.delete<unknown>(`${PRODUCTS_URL}/${encodeURIComponent(id)}`)
