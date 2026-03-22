import { configureStore } from '@reduxjs/toolkit'
import { api } from './apiService'
import authReducer from '../features/auth/authSlice'
import { setupListeners } from '@reduxjs/toolkit/query'

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
},
)

setupListeners(store.dispatch)