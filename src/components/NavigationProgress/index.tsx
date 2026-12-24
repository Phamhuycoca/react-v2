import { useNavigation } from 'react-router'
import { useStyles } from './style'

/** Thanh tiến trình ở đầu trang, hiện khi router đang tải trang mới. */
export default function NavigationProgress() {
  const { styles, cx } = useStyles()
  const isLoading = useNavigation().state !== 'idle'

  return (
    <div
      className={cx(styles.bar, isLoading && styles.loading)}
      role="progressbar"
      aria-label="Đang tải trang"
      aria-hidden={!isLoading}
    />
  )
}
