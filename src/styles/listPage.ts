import { createStyles } from 'antd-style'

export const useListPageStyles = createStyles(({ token }) => ({
  container: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: token.paddingLG,
  },
  toolbar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: token.marginSM,
    justifyContent: 'space-between',
    marginBottom: token.margin,
  },
  filters: {
    display: 'flex',
    flex: 1,
    flexWrap: 'wrap',
    gap: token.marginSM,
  },
  search: {
    maxWidth: 320,
  },
  select: {
    width: 170,
  },
  section: {
    marginBottom: token.margin,
  },
  error: {
    marginBottom: token.margin,
  },
}))
