import { Subject } from 'rxjs'
import {
  createCategory,
  deleteCategory,
  updateCategory,
  type Category,
  type CategoryInput,
} from '../../api'
import { createModal, refreshAfter } from '../../rx'

/** Modal thêm/sửa: open({}) để thêm mới, open({ category }) để sửa. */
export const categoryModal = createModal<{ category?: Category }>()

/** Gọi categoriesRefresh$.next() để tải lại danh sách danh mục. */
export const categoriesRefresh$ = new Subject<void>()

/** Lưu xong thì đóng modal và làm mới danh sách. */
export const saveCategory = (values: CategoryInput, category?: Category) =>
  (category ? updateCategory(category.id, values) : createCategory(values)).pipe(
    refreshAfter(categoriesRefresh$, categoryModal),
  )

/** Xóa xong thì làm mới danh sách. */
export const removeCategory = (category: Category) =>
  deleteCategory(category.id).pipe(refreshAfter(categoriesRefresh$))
