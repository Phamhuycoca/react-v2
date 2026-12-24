import { App as AntdApp, ConfigProvider } from 'antd'
import { ThemeProvider } from 'antd-style'
import viVN from 'antd/locale/vi_VN'
import { RouterProvider } from 'react-router/dom'
import { router } from './routes/router'
import { GlobalStyle } from './theme/GlobalStyle'
import { themeConfig } from './theme/themeConfig'
import { getSavedThemeMode } from './theme/themeMode'

export default function App() {
  return (
    <ConfigProvider locale={viVN}>
      <ThemeProvider defaultThemeMode={getSavedThemeMode()} theme={themeConfig}>
        <GlobalStyle />
        <AntdApp>
          <RouterProvider router={router} />
        </AntdApp>
      </ThemeProvider>
    </ConfigProvider>
  )
}
