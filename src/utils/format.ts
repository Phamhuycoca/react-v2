const price = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })
const number = new Intl.NumberFormat('vi-VN')
const dateTime = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' })

export const formatPrice = (value: number) => price.format(value)
export const formatNumber = (value: number) => number.format(value)
/** Nhận chuỗi ngày ISO, ví dụ 2026-12-24T03:00:00Z. */
export const formatDateTime = (value: string) => dateTime.format(new Date(value))
