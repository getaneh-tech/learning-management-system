import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import { clearAuthState, loadAuthState, saveAuthState } from '../../lib/storage'
import type { AuthState, User } from '../../lib/types'

const initialState: AuthState = loadAuthState()

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ accessToken: string; refreshToken: string; user: User }>,
    ) => {
      state.accessToken = action.payload.accessToken
      state.refreshToken = action.payload.refreshToken
      state.user = action.payload.user
      saveAuthState(state)
    },
    updateTokens: (state, action: PayloadAction<{ accessToken: string; refreshToken?: string }>) => {
      state.accessToken = action.payload.accessToken
      if (action.payload.refreshToken) {
        state.refreshToken = action.payload.refreshToken
      }
      saveAuthState(state)
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload
      saveAuthState(state)
    },
    clearCredentials: (state) => {
      state.accessToken = null
      state.refreshToken = null
      state.user = null
      clearAuthState()
    },
  },
})

export const { setCredentials, updateTokens, setUser, clearCredentials } = authSlice.actions
export const authReducer = authSlice.reducer

export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.user
export const selectAuthToken = (state: { auth: AuthState }) => state.auth.accessToken
export const selectRefreshToken = (state: { auth: AuthState }) => state.auth.refreshToken
