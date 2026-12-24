import { Subject, tap } from 'rxjs'
import {
  createUser,
  deleteUser,
  loadCurrentUser,
  updateUser,
  type CreateUserInput,
  type ManagedUser,
} from '../../api'
import { createModal, refreshAfter } from '../../rx'
import { store } from '../../store'
import { selectUser } from '../../store/userSlice'

/** Modal thêm/sửa: open({}) để thêm mới, open({ user }) để sửa. */
export const userModal = createModal<{ user?: ManagedUser }>()

/** Gọi usersRefresh$.next() để tải lại danh sách người dùng. */
export const usersRefresh$ = new Subject<void>()

/** Lưu xong thì đóng modal và làm mới danh sách. */
export const saveUser = (values: CreateUserInput, user?: ManagedUser) =>
  (user ? updateUser(user.id, values) : createUser(values)).pipe(
    refreshAfter(usersRefresh$, userModal),
    tap(() => {
      // Sửa chính mình thì tải lại quyền. Nếu lỗi, quyền mới sẽ có khi tải lại trang.
      if (user && user.id === selectUser(store.getState())?.id) {
        loadCurrentUser({ force: true }).catch(() => undefined)
      }
    }),
  )

/** Xóa xong thì làm mới danh sách. */
export const removeUser = (user: ManagedUser) =>
  deleteUser(user.id).pipe(refreshAfter(usersRefresh$))
