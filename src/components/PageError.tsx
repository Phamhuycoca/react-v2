import { Button, Result } from 'antd'

/** Hiện khi không tải được trang (mất mạng, vừa có bản deploy mới) hoặc trang bị lỗi. */
export default function PageError() {
  return (
    <Result
      status="error"
      title="Không thể hiển thị trang"
      subTitle="Vui lòng kiểm tra kết nối mạng rồi tải lại trang."
      extra={
        <Button type="primary" onClick={() => window.location.reload()}>
          Tải lại trang
        </Button>
      }
    />
  )
}
