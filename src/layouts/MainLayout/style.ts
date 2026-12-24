import { createStyles } from 'antd-style'

export const useStyles = createStyles(({ token }) => ({
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: `${token.paddingSM}px ${token.paddingLG}px`,
    background: token.colorBgContainer,
    borderBottom: `1px solid ${token.colorBorderSecondary}`,
  },
  brand: {
    color: token.colorText,
    fontSize: token.fontSizeLG,
    fontWeight: token.fontWeightStrong,
  },
  link: {
    color: token.colorTextSecondary,
  },
  activeLink: {
    color: token.colorPrimary,
  },
}))
