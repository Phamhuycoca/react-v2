import { createStyles } from 'antd-style'

export const useStyles = createStyles(({ token }) => ({
  page: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
    minHeight: '100vh',
    padding: token.padding,
  },
  themeSwitch: {
    position: 'absolute',
    top: token.padding,
    right: token.paddingLG,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    boxShadow: token.boxShadowTertiary,
  },
  title: {
    textAlign: 'center',
  },
  error: {
    marginBottom: token.marginLG,
  },
}))
