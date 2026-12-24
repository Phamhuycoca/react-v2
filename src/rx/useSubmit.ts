import { App } from 'antd'
import { useState } from 'react'
import { finalize, type Observable } from 'rxjs'
import { getErrorMessage } from '../api/getErrorMessage'

interface UseSubmitOptions {
  /** inline: trả lỗi qua error để tự hiện trong form. message: hiện thông báo nổi. */
  showError?: 'inline' | 'message'
}

/** Chạy một thao tác lưu, xóa... kèm trạng thái đang xử lý, thông báo thành công và lỗi. */
export function useSubmit({ showError = 'inline' }: UseSubmitOptions = {}) {
  const { message } = App.useApp()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>()

  /** Promise trả về luôn thành công khi thao tác kết thúc, dùng được cho onConfirm của Popconfirm. */
  const submit = (action$: Observable<unknown>, successMessage: string) =>
    new Promise<void>((resolve) => {
      setSubmitting(true)
      setError(undefined)
      // Không unsubscribe khi component đóng, vì hủy giữa chừng không chắc backend đã dừng.
      action$
        .pipe(
          finalize(() => {
            setSubmitting(false)
            resolve()
          }),
        )
        .subscribe({
          complete: () => message.success(successMessage),
          error: (err: unknown) => {
            if (showError === 'message') message.error(getErrorMessage(err))
            else setError(getErrorMessage(err))
          },
        })
    })

  return { submit, submitting, error, setError }
}
