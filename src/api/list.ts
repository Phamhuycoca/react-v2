// Quy ước chung cho các API danh sách. Sửa tên tham số cho khớp với backend.
export interface ListQuery {
  page: number
  pageSize: number
  search: string
  /** Bộ lọc riêng của từng trang, ví dụ { status: 'pending' }. */
  filters: Record<string, string>
}

export interface ListPage<T> {
  items: T[]
  total: number
}

export const toListParams = ({ page, pageSize, search, filters }: ListQuery) => ({
  ...filters,
  page,
  page_size: pageSize,
  search: search || undefined,
})
