import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'
import userReducer from './userSlice'

// src/api dùng store này, nên không import src/api trong src/store để tránh import vòng.
export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
  },
  // Tắt ở bản production để token không hiện trong Redux DevTools.
  devTools: import.meta.env.DEV,
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
