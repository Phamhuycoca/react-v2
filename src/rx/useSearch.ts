import { useEffect, useState } from 'react'
import {
  debounceTime,
  distinctUntilChanged,
  map,
  startWith,
  Subject,
  switchMap,
  type Observable,
} from 'rxjs'
import { toLoadState, type LoadState } from './operators'

const DEBOUNCE_MS = 300

/**
 * Tìm kiếm khi gõ: đợi ngừng gõ mới gọi API và hủy lần tìm cũ. Lần đầu tìm với từ khóa rỗng.
 * load phải khai báo ngoài component.
 */
export function useSearch<T>(load: (search: string) => Observable<T>) {
  const [search$] = useState(() => new Subject<string>())
  const [state, setState] = useState<LoadState<T>>({ loading: true })

  useEffect(() => {
    const subscription = search$
      .pipe(
        map((text) => text.trim()),
        debounceTime(DEBOUNCE_MS),
        startWith(''),
        distinctUntilChanged(),
        switchMap((search) => load(search).pipe(toLoadState())),
      )
      .subscribe(setState)

    return () => subscription.unsubscribe()
  }, [load, search$])

  return { ...state, search: (text: string) => search$.next(text) }
}
