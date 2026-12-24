import { createGlobalStyle } from 'antd-style'

export const GlobalStyle = createGlobalStyle`
  body {
    margin: 0;
    background: ${({ theme }) => theme.colorBgLayout};
  }
`
