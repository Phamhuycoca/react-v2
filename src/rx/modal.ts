import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { BehaviorSubject } from 'rxjs'

/** Tạo bộ điều khiển modal, mở và đóng được từ bất kỳ đâu. T là dữ liệu truyền vào khi mở. */
export function createModal<T extends object>() {
  // null là đang đóng.
  const state$ = new BehaviorSubject<T | null>(null)
  return {
    state$,
    open: (data: T) => state$.next(data),
    close: () => state$.next(null),
  }
}

/** Trả về dữ liệu của modal đang mở, hoặc null khi đóng. Tự đóng modal khi rời trang. */
export function useModal<T extends object>({ state$ }: { state$: BehaviorSubject<T | null> }) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const subscription = state$.subscribe(onChange)
      return () => subscription.unsubscribe()
    },
    [state$],
  )
  // Trạng thái modal nằm ngoài component nên phải tự đóng khi rời trang.
  useEffect(() => () => state$.next(null), [state$])

  return useSyncExternalStore(subscribe, () => state$.getValue())
}
