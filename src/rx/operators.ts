import {
  catchError,
  map,
  of,
  startWith,
  tap,
  type MonoTypeOperatorFunction,
  type OperatorFunction,
  type Subject,
} from 'rxjs'
import { getErrorMessage } from '../api/getErrorMessage'

export interface LoadState<T> {
  data?: T
  loading: boolean
  error?: string
}

/**
 * Đổi kết quả gọi API thành trạng thái: đang tải, có dữ liệu hoặc lỗi.
 * Lỗi được đổi thành dữ liệu nên luồng bên ngoài không bị ngắt, đặt operator này bên trong switchMap.
 */
export const toLoadState = <T>(): OperatorFunction<T, LoadState<T>> => (source$) =>
  source$.pipe(
    map((data): LoadState<T> => ({ data, loading: false })),
    catchError((error: unknown) => of({ loading: false, error: getErrorMessage(error) })),
    startWith({ loading: true }),
  )

/** Khi thành công thì đóng modal (nếu có) và phát refresh$ để tải lại dữ liệu. */
export const refreshAfter = <T>(
  refresh$: Subject<void>,
  modal?: { close: () => void },
): MonoTypeOperatorFunction<T> =>
  tap(() => {
    modal?.close()
    refresh$.next()
  })
