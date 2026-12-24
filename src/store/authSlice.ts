import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface AuthState {
  accessToken: string | null
}

const initialState: AuthState = { accessToken: null }

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    accessTokenChanged(state, action: PayloadAction<string | null>) {
      state.accessToken = action.payload
    },
  },
  selectors: {
    selectAccessToken: (state) => state.accessToken,
    selectIsLoggedIn: (state) => state.accessToken !== null,
  },
})

export const { accessTokenChanged } = authSlice.actions
export const { selectAccessToken, selectIsLoggedIn } = authSlice.selectors
export default authSlice.reducer
