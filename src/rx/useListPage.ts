import type { TablePaginationConfig } from 'antd'
import { useEffect } from 'react'
import type { Observable } from 'rxjs'
import type { ListPage, ListQuery } from '../api'
import { PAGE_SIZES, useListQuery } from '../hooks/useListQuery'
import { useLoad } from './useLoad'

const NO_FILTERS: readonly string[] = []

/**
 * Tải danh sách theo bộ lọc trên URL và tải lại mỗi khi refresh$ phát.
 * filterKeys là tên các bộ lọc riêng của trang, ví dụ ['status'].
 * Các tham số phải khai báo ngoài component, nếu không danh sách sẽ tải lại liên tục.
 */
export function useListPage<T>(
  load: (query: ListQuery) => Observable<ListPage<T>>,
  refresh$: Observable<void>,
  filterKeys: readonly string[] = NO_FILTERS,
) {
  const { query, changeQuery, changeFilter } = useListQuery(filterKeys)
  const { data, loading, error } = useLoad(load, query, refresh$)
  const items = data?.items ?? []
  const total = data?.total ?? 0

  // Trang trên URL vượt quá số trang hiện có (link cũ, dữ liệu vừa bị xóa) thì về trang cuối.
  const lastPage = Math.max(1, Math.ceil(total / query.pageSize))
  const isPastEnd = !loading && !error && items.length === 0 && query.page > lastPage
  useEffect(() => {
    if (isPastEnd) changeQuery({ page: lastPage }, { replace: true })
  })

  const pagination: TablePaginationConfig = {
    current: query.page,
    pageSize: query.pageSize,
    total,
    showSizeChanger: true,
    pageSizeOptions: PAGE_SIZES,
    onChange: (page, pageSize) =>
      changeQuery({ page: pageSize === query.pageSize ? page : 1, pageSize }),
  }

  return {
    items,
    loading,
    error,
    pagination,
    search: query.search,
    changeSearch: (search: string) => changeQuery({ search, page: 1 }),
    filters: query.filters as Partial<Record<string, string>>,
    changeFilter,
  }
}
