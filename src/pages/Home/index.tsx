import { SmileOutlined } from '@ant-design/icons'
import { App, Button, Card, Typography } from 'antd'
import { useStyles } from './style'

export default function Home() {
  const { styles } = useStyles()
  const { message } = App.useApp()

  return (
    <div className={styles.container}>
      <Card className={styles.card} title="React + Vite + Ant Design">
        <Typography.Paragraph>
          Style của trang này nằm trong <span className={styles.highlight}>style.ts</span>.
        </Typography.Paragraph>
        <Button
          type="primary"
          icon={<SmileOutlined />}
          onClick={() => message.success('Xin chào!')}
        >
          Bấm thử
        </Button>
      </Card>
    </div>
  )
}
