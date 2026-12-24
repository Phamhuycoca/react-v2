import { createStyles } from 'antd-style'

export const useStyles = createStyles(({ token }) => ({
  container: {
    maxWidth: 720,
    margin: '0 auto',
    padding: token.paddingLG,
  },
  card: {
    boxShadow: token.boxShadowTertiary,
    transition: `box-shadow ${token.motionDurationMid}`,
    '&:hover': {
      boxShadow: token.boxShadowSecondary,
    },
  },
  highlight: {
    color: token.colorPrimary,
    fontWeight: token.fontWeightStrong,
  },
}))
