# Hướng dẫn style component

Dự án viết style bằng TypeScript với [`antd-style`](https://github.com/ant-design/antd-style), dùng chung token với Ant Design. Không dùng file `.css`.

## 1. Chọn cách style

| Bạn muốn | Cách làm |
| --- | --- |
| Đổi màu chủ đạo, bo góc, font toàn app | `token` trong [themeConfig.ts](../src/theme/themeConfig.ts) |
| Đổi một loại component antd ở mọi nơi | `components` trong `themeConfig.ts` |
| Style riêng cho một trang hoặc component | `createStyles` trong `style.ts` |
| Style cho `body`, `html` | [GlobalStyle.ts](../src/theme/GlobalStyle.ts) |
| Giá trị tính lúc chạy (ví dụ `width` theo %) | Thuộc tính `style={{ ... }}` |

Ví dụ đổi mọi `Button` và `Table`:

```ts
export const themeConfig: ThemeConfig = {
  token: { colorPrimary: '#1677ff', borderRadius: 8 },
  components: {
    Button: { fontWeight: 600 },
    Table: { headerBg: '#fafafa' }, // màu cố định, không tự đổi ở chế độ tối
  },
}
```

## 2. Mẫu cơ bản

Mỗi component có style riêng nằm trong một thư mục:

```
src/components/UserCard/
  index.tsx
  style.ts
```

```ts
// style.ts
import { createStyles } from 'antd-style'

export const useStyles = createStyles(({ token }) => ({
  card: {
    padding: token.paddingLG,
    background: token.colorBgContainer,
    borderRadius: token.borderRadiusLG,
    '&:hover': { boxShadow: token.boxShadowSecondary },
  },
  name: {
    color: token.colorText,
    fontWeight: token.fontWeightStrong,
  },
}))
```

```tsx
// index.tsx
import { useStyles } from './style'

export default function UserCard({ name }: { name: string }) {
  const { styles } = useStyles()
  return (
    <div className={styles.card}>
      <span className={styles.name}>{name}</span>
    </div>
  )
}
```

## 3. Dùng token thay vì ghi cứng giá trị

Token tự đổi theo chế độ sáng/tối, còn mã màu như `'#fff'` thì không.

| Nhóm | Token hay dùng |
| --- | --- |
| Chữ | `colorText`, `colorTextSecondary` |
| Nền | `colorBgContainer` (thẻ, bảng), `colorBgLayout` (nền trang) |
| Viền | `colorBorder`, `colorBorderSecondary` |
| Trạng thái | `colorPrimary`, `colorSuccess`, `colorWarning`, `colorError` |
| Khoảng cách | `paddingSM` (12), `padding` (16), `paddingLG` (24), tương tự với `margin` |
| Cỡ chữ | `fontSizeSM`, `fontSize`, `fontSizeLG` |

Số tự thêm `px`. Khi ghép chuỗi thì phải tự ghi:

```ts
padding: `${token.paddingSM}px ${token.paddingLG}px`
```

## 4. Style theo props

```ts
export const useStyles = createStyles(({ token }, { active }: { active: boolean }) => ({
  item: { borderColor: active ? token.colorPrimary : token.colorBorder },
}))
```

```tsx
const { styles } = useStyles({ active })
```

Nếu chỉ bật/tắt, dùng `cx` sẽ gọn hơn. Khi trùng thuộc tính, class đứng sau thắng:

```tsx
const { styles, cx } = useStyles()

return <div className={cx(styles.item, active && styles.itemActive, className)} />
```

## 5. Màn hình nhỏ, chế độ tối, hiệu ứng

```ts
import { createStyles, keyframes } from 'antd-style'

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`

export const useStyles = createStyles(({ token, responsive, isDarkMode }) => ({
  box: {
    padding: token.paddingLG,
    animation: `${fadeIn} 300ms`,
    // Chỉ cần isDarkMode khi token không đủ đáp ứng.
    opacity: isDarkMode ? 0.9 : 1,
    [responsive.mobile]: { padding: token.paddingSM }, // dưới 576px
  },
}))
```

## 6. Style component của antd

Làm theo thứ tự ưu tiên sau.

**a. `className`** cho phần ngoài cùng:

```tsx
<Card className={styles.card} />
```

**b. `classNames`** cho từng phần bên trong:

```tsx
<Card title="Hồ sơ" classNames={{ header: styles.header, body: styles.body }} />
```

**c. Chọn theo class của antd**, chỉ khi hai cách trên không làm được, vì class nội bộ có thể đổi khi nâng cấp:

```ts
export const useStyles = createStyles(({ prefixCls }) => ({
  table: { [`.${prefixCls}-table-cell`]: { whiteSpace: 'nowrap' } },
}))
```

Để đổi màu nút, dùng `components.Button` trong `themeConfig.ts` hoặc prop `color`/`variant`. Nếu ghi đè `background` bằng class, bạn phải tự viết lại cả màu khi hover, bấm và vô hiệu hóa.

## 7. Lỗi thường gặp

- **Đổi chế độ tối mà màu không đổi:** đang ghi cứng mã màu, hãy đổi sang token.
- **Style không ăn:** quên gắn `className`, hoặc component nhận `className` nhưng không truyền xuống thẻ bên trong.
- **Khoảng cách sai khi ghép chuỗi:** thiếu `px`.
- **Lỗi khi gọi `useStyles()`:** đây là hook nên phải gọi ở đầu component, không gọi trong `if`, vòng lặp hay sau `return`.
- **Nháy màu khi F5 ở chế độ tối:** nếu đổi `colorBgLayout` của chế độ tối, sửa cả màu nền trong [index.html](../index.html) cho khớp.

## 8. Ví dụ trong dự án

- [Login/style.ts](../src/pages/Login/style.ts): bố cục căn giữa
- [MainLayout/style.ts](../src/layouts/MainLayout/style.ts): link đang chọn, dùng với `cx`
- [NavigationProgress/style.ts](../src/components/NavigationProgress/style.ts): `keyframes` và transition
