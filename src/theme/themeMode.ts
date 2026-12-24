// index.html đọc cùng key này để đặt nền tối trước khi app tải xong. Đổi key thì sửa cả hai nơi.
const STORAGE_KEY = 'theme_mode'

type SavedThemeMode = 'light' | 'dark'

export const getSavedThemeMode = (): SavedThemeMode =>
  localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light'

export function saveThemeMode(mode: SavedThemeMode) {
  localStorage.setItem(STORAGE_KEY, mode)
  document.documentElement.dataset.theme = mode
}
