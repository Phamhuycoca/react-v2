import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { ListQuery } from '../api'

export const PAGE_SIZES = [10, 20, 50, 100]
const DEFAULT_PAGE_SIZE = PAGE_SIZES[0]

function parseQuery(params: URLSearchParams, filterKeys: readonly string[]): ListQuery {
  // URL có thể bị sửa tay nên giá trị sai thì dùng mặc định.
  const page = Number(params.get('page'))
  const pageSize = Number(params.get('page_size'))
  return {
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
    search: params.get('search')?.trim() ?? '',
    filters: Object.fromEntries(
      filterKeys.map((key) => [key, params.get(key) ?? '']).filter(([, value]) => value),
    ),
  }
}

/** Bộ lọc nằm trên URL nên còn nguyên khi F5, bấm Back hoặc gửi link. filterKeys phải khai báo ngoài component. */
export function useListQuery(filterKeys: readonly string[]) {
  const [params, setParams] = useSearchParams()
  const query = useMemo(() => parseQuery(params, filterKeys), [params, filterKeys])

  const changeQuery = (changes: Partial<ListQuery>, options?: { replace?: boolean }) => {
    // Đọc thẳng từ URL vì query có thể đã cũ nếu người dùng thao tác liên tiếp thật nhanh.
    const latest = parseQuery(new URLSearchParams(window.location.search), filterKeys)
    const next = { ...latest, ...changes }
    // Bỏ các giá trị mặc định cho URL gọn.
    const nextParams = new URLSearchParams()
    if (next.search) nextParams.set('search', next.search)
    for (const [key, value] of Object.entries(next.filters)) nextParams.set(key, value)
    if (next.page !== 1) nextParams.set('page', String(next.page))
    if (next.pageSize !== DEFAULT_PAGE_SIZE) nextParams.set('page_size', String(next.pageSize))
    setParams(nextParams, options)
  }

  /** Bỏ trống value để xóa bộ lọc. */
  const changeFilter = (key: string, value?: string) => {
    const latest = parseQuery(new URLSearchParams(window.location.search), filterKeys)
    const { [key]: _removed, ...others } = latest.filters
    changeQuery({ filters: value ? { ...others, [key]: value } : others, page: 1 })
  }

  return { query, changeQuery, changeFilter }
}
