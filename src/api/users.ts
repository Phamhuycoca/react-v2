import { map, type Observable } from 'rxjs'
import { api } from './http'
import { toListParams, type ListPage, type ListQuery } from './list'

// Sửa đường dẫn, kiểu dữ liệu và phần chuyển đổi bên dưới cho khớp với backend.
const USERS_URL = '/users'

export interface ManagedUser {
  id: string | number
  username: string
  fullName: string
  email: string
  permissions: string[]
}

export type UpdateUserInput = Pick<ManagedUser, 'fullName' | 'email' | 'permissions'>
export type CreateUserInput = UpdateUserInput & { username: string; password: string }

interface UserResponse {
  id: string | number
  username: string
  full_name: string | null
  email: string | null
  permissions: string[] | null
}

const toUser = (data: UserResponse): ManagedUser => ({
  id: data.id,
  username: data.username,
  fullName: data.full_name ?? '',
  email: data.email ?? '',
  permissions: data.permissions ?? [],
})

const toUpdateBody = ({ fullName, email, permissions }: UpdateUserInput) => ({
  full_name: fullName,
  email,
  permissions,
})

export const getUsers = (query: ListQuery): Observable<ListPage<ManagedUser>> =>
  api
    .get<ListPage<UserResponse>>(USERS_URL, { params: toListParams(query) })
    .pipe(map((data) => ({ items: data.items.map(toUser), total: data.total })))

export const createUser = (input: CreateUserInput) =>
  api.post<unknown>(USERS_URL, {
    username: input.username,
    password: input.password,
    ...toUpdateBody(input),
  })

export const updateUser = (id: ManagedUser['id'], input: UpdateUserInput) =>
  api.put<unknown>(`${USERS_URL}/${encodeURIComponent(id)}`, toUpdateBody(input))

export const deleteUser = (id: ManagedUser['id']) =>
  api.delete<unknown>(`${USERS_URL}/${encodeURIComponent(id)}`)
