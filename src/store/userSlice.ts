import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { accessTokenChanged } from './authSlice'

export interface User {
  id: string | number
  username: string
  fullName: string
  permissions: string[]
}

interface UserState {
  current: User | null
}

const initialState: UserState = { current: null }

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    userLoaded(state, action: PayloadAction<User>) {
      state.current = action.payload
    },
  },
  extraReducers: (builder) => {
    // Đăng xuất hoặc hết phiên thì xóa luôn thông tin và quyền.
    builder.addCase(accessTokenChanged, (state, action) => {
      if (action.payload === null) state.current = null
    })
  },
  selectors: {
    selectUser: (state) => state.current,
    selectHasPermission: (state, permission: string) =>
      state.current?.permissions.includes(permission) ?? false,
  },
})

export const { userLoaded } = userSlice.actions
export const { selectUser, selectHasPermission } = userSlice.selectors
export default userSlice.reducer
