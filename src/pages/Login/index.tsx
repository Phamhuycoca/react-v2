import { LockOutlined, UserOutlined } from '@ant-design/icons'
import { Alert, Button, Card, Form, Input, Typography } from 'antd'
import axios from 'axios'
import { useState } from 'react'
import { Navigate, useLocation, useNavigate, type Location } from 'react-router'
import { finalize, switchMap } from 'rxjs'
import { isLoggedIn, login, type LoginRequest } from '../../api'
import ThemeSwitch from '../../components/ThemeSwitch'
import { useStyles } from './style'

function getLoginError(error: unknown) {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined
  return status === 400 || status === 401
    ? 'Tên đăng nhập hoặc mật khẩu không đúng.'
    : 'Không thể đăng nhập lúc này. Vui lòng thử lại sau.'
}

export default function Login() {
  const { styles } = useStyles()
  const navigate = useNavigate()
  const location = useLocation()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>()

  // Trang người dùng định mở trước khi bị chuyển sang đăng nhập.
  const from = (location.state as { from?: Location } | null)?.from ?? '/'

  if (isLoggedIn()) return <Navigate to={from} replace />

  const handleSubmit = (values: LoginRequest) => {
    setLoading(true)
    setError(undefined)
    login(values)
      .pipe(
        // Giữ trạng thái đang xử lý cho đến khi trang mới tải xong.
        switchMap(async () => navigate(from, { replace: true })),
        finalize(() => setLoading(false)),
      )
      .subscribe({ error: (err: unknown) => setError(getLoginError(err)) })
  }

  return (
    <main className={styles.page}>
      <div className={styles.themeSwitch}>
        <ThemeSwitch />
      </div>
      <Card className={styles.card}>
        <Typography.Title level={3} className={styles.title}>
          Đăng nhập
        </Typography.Title>
        {error && <Alert className={styles.error} type="error" showIcon title={error} />}
        <Form<LoginRequest> layout="vertical" onFinish={handleSubmit} requiredMark={false}>
          <Form.Item
            name="username"
            label="Tên đăng nhập"
            rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập tên đăng nhập' }]}
          >
            <Input prefix={<UserOutlined />} autoComplete="username" autoFocus />
          </Form.Item>
          <Form.Item
            name="password"
            label="Mật khẩu"
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
          >
            <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block>
            Đăng nhập
          </Button>
        </Form>
      </Card>
    </main>
  )
}
