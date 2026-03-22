import { createSlice } from '@reduxjs/toolkit'

const stored = (() => {
  try {
    const t = localStorage.getItem('prakalp_token')
    const u = localStorage.getItem('prakalp_user')
    return { token: t, user: u ? JSON.parse(u) : null }
  } catch { return { token: null, user: null } }
})()

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: stored.token,
    user: stored.user,
    isAuthenticated: !!stored.token,
  },
  reducers: {
    setCredentials: (state, { payload: { token, user } }) => {
      state.token = token
      state.user = user
      state.isAuthenticated = true
      localStorage.setItem('prakalp_token', token)
      localStorage.setItem('prakalp_user', JSON.stringify(user))
    },
    logout: (state) => {
      state.token = null
      state.user = null
      state.isAuthenticated = false
      localStorage.removeItem('prakalp_token')
      localStorage.removeItem('prakalp_user')
    },
    updateUser: (state, { payload }) => {
      state.user = { ...state.user, ...payload }
      localStorage.setItem('prakalp_user', JSON.stringify(state.user))
    },
  },
})

export const { setCredentials, logout, updateUser } = authSlice.actions
export default authSlice.reducer
export const selectCurrentUser = (state) => state.auth.user
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated
export const selectToken = (state) => state.auth.token
