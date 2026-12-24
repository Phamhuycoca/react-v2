import { map, type Observable } from 'rxjs'
import { api } from './http'
import { toListParams, type ListPage, type ListQuery } from './list'

// Sửa đường dẫn, kiểu dữ liệu và phần chuyển đổi bên dưới cho khớp với backend.
const CATEGORIES_URL = '/categories'

export interface Category {
  id: string | number
  name: string
  description: string
}

export type CategoryInput = Omit<Category, 'id'>

type CategoryResponse = Omit<Category, 'description'> & { description: string | null }

const toCategory = (data: CategoryResponse): Category => ({
  id: data.id,
  name: data.name,
  description: data.description ?? '',
})

const toBody = ({ name, description }: CategoryInput) => ({ name, description })

export const getCategories = (query: ListQuery): Observable<ListPage<Category>> =>
  api
    .get<ListPage<CategoryResponse>>(CATEGORIES_URL, { params: toListParams(query) })
    .pipe(map((data) => ({ items: data.items.map(toCategory), total: data.total })))

export const createCategory = (input: CategoryInput) =>
  api.post<unknown>(CATEGORIES_URL, toBody(input))

export const updateCategory = (id: Category['id'], input: CategoryInput) =>
  api.put<unknown>(`${CATEGORIES_URL}/${encodeURIComponent(id)}`, toBody(input))

export const deleteCategory = (id: Category['id']) =>
  api.delete<unknown>(`${CATEGORIES_URL}/${encodeURIComponent(id)}`)
