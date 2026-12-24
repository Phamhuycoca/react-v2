import { createStyles, keyframes } from 'antd-style'

// Chuyển trang nhanh hơn mức này thì không hiện thanh, tránh nhấp nháy.
const SHOW_DELAY = '150ms'

// Chạy nhanh lúc đầu rồi chậm dần, dừng ở 90% cho đến khi trang tải xong.
const grow = keyframes`
  from { transform: scaleX(0); }
  to { transform: scaleX(0.9); }
`

export const useStyles = createStyles(({ token }) => ({
  bar: {
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: token.zIndexPopupBase,
    width: '100%',
    height: 3,
    background: token.colorPrimary,
    transformOrigin: 'left',
    pointerEvents: 'none',
    opacity: 0,
    transition: 'opacity 300ms',
  },
  loading: {
    opacity: 1,
    transition: `opacity 0s ${SHOW_DELAY}`,
    animation: `${grow} 8s cubic-bezier(0.1, 0.7, 0.2, 1) ${SHOW_DELAY} both`,
  },
}))
