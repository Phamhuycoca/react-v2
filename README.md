# React + Vite + TypeScript + Ant Design

```bash
npm install
npm run dev      # chạy môi trường phát triển
npm run build    # kiểm tra type và build
npm run lint     # kiểm tra code
npm run preview  # xem thử bản build
```

## Style bằng TypeScript

- `src/theme/themeConfig.ts`: token chung của antd (màu, bo góc...)
- `src/theme/GlobalStyle.ts`: style toàn cục
- `src/pages/<Trang>/style.ts`: style riêng, viết bằng `createStyles` của `antd-style`

Cách viết chi tiết và các lỗi thường gặp: [docs/STYLE_GUIDE.md](docs/STYLE_GUIDE.md).

## Gọi API

Sao chép `.env.example` thành `.env.local` và sửa `VITE_API_BASE_URL`. Dùng `api` từ `src/api`, các hàm
trả về Observable của RxJS nên phải `subscribe` thì request mới được gửi. Token được tự gắn và tự làm mới khi gặp lỗi 401. Endpoint refresh khai báo trong `src/api/refreshToken.ts`.

## Thêm trang

Khai báo trang trong `src/routes/router.tsx`. Trang nằm trong `RequireAuth` chỉ mở được sau khi đăng nhập.
Trang cần quyền riêng thì bọc thêm `RequirePermission`, thiếu quyền sẽ hiện trang 403.
API đăng nhập khai báo trong `src/api/auth.ts`.

## Quản lý người dùng

Trang `/users`, mã quyền khai báo trong `src/constants/permissions.ts`, API trong `src/api/users.ts`:

| API | Quyền | Dữ liệu |
| --- | --- | --- |
| `GET /users?page=1&page_size=10&search=` | `users.view` | Trả `{ items: [{ id, username, full_name, email, permissions }], total }` |
| `POST /users` | `users.create` | Gửi `{ username, password, full_name, email, permissions }` |
| `PUT /users/:id` | `users.update` | Gửi `{ full_name, email, permissions }` |
| `DELETE /users/:id` | `users.delete` | |

Lỗi 4xx (ở mọi API) nên kèm `{ message }` để hiện cho người dùng. Backend phải kiểm tra quyền ở từng API, và không cho người dùng gán quyền vượt quá quyền của mình.

Bộ lọc nằm trên URL (`src/hooks/useListQuery.ts`) nên còn nguyên khi F5. Chế độ sáng/tối lưu trong `localStorage` (`src/theme/themeMode.ts`).

## Quản lý danh mục

Trang `/categories`, API trong `src/api/categories.ts`:

| API | Quyền | Dữ liệu |
| --- | --- | --- |
| `GET /categories?page=1&page_size=10&search=` | `categories.view` | Trả `{ items: [{ id, name, description }], total }` |
| `POST /categories` | `categories.create` | Gửi `{ name, description }` |
| `PUT /categories/:id` | `categories.update` | Như trên |
| `DELETE /categories/:id` | `categories.delete` | |

## Quản lý sản phẩm

Trang `/products`, API trong `src/api/products.ts`:

| API | Quyền | Dữ liệu |
| --- | --- | --- |
| `GET /products?page=1&page_size=10&search=` | `products.view` | Trả `{ items: [{ id, code, name, price, quantity, description }], total }` |
| `POST /products` | `products.create` | Gửi `{ code, name, price, quantity, description }` |
| `PUT /products/:id` | `products.update` | Như trên |
| `DELETE /products/:id` | `products.delete` | |

`price` và `quantity` là số nguyên (number), `price` tính bằng đồng.

## Quản lý đơn hàng

Trang `/orders`, API trong `src/api/orders.ts`, trạng thái và quy trình chuyển trong `src/constants/orderStatus.ts`:

| API | Quyền | Dữ liệu |
| --- | --- | --- |
| `GET /orders?page=1&page_size=10&search=&status=` | `orders.view` | Trả `{ items: [{ id, code, customer_name, customer_phone, total, status, created_at }], total }` |
| `GET /orders/:id` | `orders.view` | Như trên, thêm `note` và `items: [{ product_id, product_name, price, quantity }]` |
| `POST /orders` | `orders.create` | Gửi `{ customer_name, customer_phone, note, items: [{ product_id, quantity }] }` |
| `PATCH /orders/:id/status` | `orders.update` | Gửi `{ status }` |

Backend tự tính giá và tổng tiền, kiểm tra tồn kho và kiểm tra bước chuyển trạng thái. `created_at` là chuỗi ISO.
Người tạo đơn cần thêm quyền `products.view` để tìm sản phẩm.

## RxJS

Phần dùng chung nằm trong `src/rx`, import từ `'../../rx'`:

| Tên | Dùng để |
| --- | --- |
| `useListPage(load, refresh$, filterKeys?)` | Trang danh sách: tìm kiếm, lọc, phân trang trên URL |
| `useLoad(load, param, refresh$?)` | Tải một dữ liệu, ví dụ chi tiết theo id |
| `useSearch(load)` | Tìm kiếm khi gõ, có chờ ngừng gõ |
| `useSubmit({ showError? })` | Lưu, xóa kèm trạng thái đang xử lý và thông báo |
| `createModal()`, `useModal(modal)` | Mở, đóng modal từ bất kỳ đâu |
| `refreshAfter(refresh$, modal?)` | Thành công thì đóng modal và làm mới danh sách |
| `toLoadState()` | Đổi kết quả API thành `{ data, loading, error }` |
| `fromRequest(request)` | Đổi Promise thành Observable, unsubscribe thì hủy request |

Các hàm `load`, `refresh$` và `filterKeys` phải khai báo ngoài component. Trang mẫu: `src/pages/Products`.

## Phiên đăng nhập

Access token chỉ nằm trong bộ nhớ, refresh token nằm trong cookie `httpOnly` do backend quản lý:

| API | Backend cần làm |
| --- | --- |
| `POST /auth/login` | Trả `{ access_token }` và `Set-Cookie` refresh token |
| `POST /auth/refresh` | Đọc cookie, trả `{ access_token }`; trả 401 nếu cookie thiếu hoặc hết hạn |
| `POST /auth/logout` | Hủy refresh token và xóa cookie |

Cookie: `HttpOnly; Secure; SameSite=Lax; Path=/api/auth` (`Path` phải khớp đường dẫn thật của API trên trình duyệt).
Nếu API khác origin, CORS cần `Access-Control-Allow-Credentials: true` và `Access-Control-Allow-Origin` ghi rõ origin, không dùng `*`.

## Redux Toolkit

- `src/store/index.ts`: khai báo store, thêm slice mới vào `reducer`
- `src/store/authSlice.ts`: access token (chỉ trong bộ nhớ, không dùng `redux-persist`)
- `src/store/userSlice.ts`: thông tin và quyền người dùng, tải từ `GET /me` (khai báo trong `src/api/user.ts`)
- `src/store/hooks.ts`: dùng `useAppSelector` và `useAppDispatch` trong component
