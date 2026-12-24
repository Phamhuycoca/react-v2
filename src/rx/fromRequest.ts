import { Observable } from 'rxjs'

/** Chuyển một lời gọi API thành Observable. Hủy subscribe thì request cũng bị hủy. */
export function fromRequest<T>(request: (signal: AbortSignal) => Promise<T>): Observable<T> {
  return new Observable<T>((subscriber) => {
    const controller = new AbortController()
    request(controller.signal).then(
      (value) => {
        subscriber.next(value)
        subscriber.complete()
      },
      (error: unknown) => subscriber.error(error),
    )
    return () => controller.abort()
  })
}
