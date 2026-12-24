import { Switch } from 'antd'
import { useThemeMode } from 'antd-style'
import { saveThemeMode } from '../theme/themeMode'

export default function ThemeSwitch() {
  const { isDarkMode, setThemeMode } = useThemeMode()

  const handleChange = (checked: boolean) => {
    const mode = checked ? 'dark' : 'light'
    setThemeMode(mode)
    saveThemeMode(mode)
  }

  return (
    <Switch
      checked={isDarkMode}
      onChange={handleChange}
      checkedChildren="Tối"
      unCheckedChildren="Sáng"
      aria-label="Chế độ tối"
    />
  )
}
