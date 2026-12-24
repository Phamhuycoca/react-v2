import { useEffect, useState } from 'react'
import { NEVER, startWith, switchMap, type Observable } from 'rxjs'
import { toLoadState, type LoadState } from './operators'

/**
 * Tải dữ liệu khi mở, khi param đổi và mỗi khi refresh$ phát. Trong lúc tải lại vẫn giữ dữ liệu cũ.
 * load và refresh$ phải khai báo ngoài component, nếu không dữ liệu sẽ tải lại liên tục.
 */
export function useLoad<T, P>(
  load: (param: P) => Observable<T>,
  param: P,
  refresh$: Observable<void> = NEVER,
): LoadState<T> {
  const [state, setState] = useState<LoadState<T>>({ loading: true })

  useEffect(() => {
    const subscription = refresh$
      .pipe(
        startWith(undefined),
        // switchMap hủy request cũ, tránh kết quả cũ ghi đè kết quả mới.
        switchMap(() => load(param).pipe(toLoadState())),
      )
      .subscribe((next) => setState((prev) => ({ data: prev.data, ...next })))

    return () => subscription.unsubscribe()
  }, [load, param, refresh$])

  return state
}
