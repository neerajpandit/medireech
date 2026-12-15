import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { authApi } from '../../services/authApi'
import { mapAuthUser, toLoginPayload } from './mapUser'

<<<<<<< HEAD
export const restoreSession = createAsyncThunk('auth/restoreSession', async () => {
  const user = await authApi.me()
  return mapAuthUser(user)
=======
export const restoreSession = createAsyncThunk('auth/restoreSession', async (_, { rejectWithValue }) => {
  try {
    const user = await authApi.me()
    return mapAuthUser(user)
  } catch (error) {
    if (error?.status === 401) {
      return rejectWithValue({ reason: 'unauthenticated' })
    }
    if (!error?.response) {
      return rejectWithValue({ reason: 'network', message: error.message })
    }
    return rejectWithValue({ reason: 'unknown', message: error.message })
  }
>>>>>>> origin/feature/frontend-integration
})

export const login = createAsyncThunk('auth/login', async ({ identifier, password }, { rejectWithValue }) => {
  try {
    const result = await authApi.login(toLoginPayload(identifier, password))
    return mapAuthUser(result.user)
  } catch (error) {
    return rejectWithValue(error.message || 'Unable to sign in')
  }
})

export const logout = createAsyncThunk('auth/logout', async () => {
  try {
    await authApi.logout()
  } catch {
    // Local session still has to clear if the API session is already gone.
  }
})

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    status: 'loading',
    error: null,
  },
  reducers: {
    clearSession(state) {
      state.user = null
      state.status = 'unauthenticated'
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload
        state.status = action.payload ? 'authenticated' : 'unauthenticated'
      })
<<<<<<< HEAD
      .addCase(restoreSession.rejected, (state) => {
        state.user = null
        state.status = 'unauthenticated'
=======
      .addCase(restoreSession.rejected, (state, action) => {
        const reason = action.payload?.reason
        if (reason === 'unauthenticated' || reason === 'unknown' || action.payload == null) {
          state.user = null
          state.status = 'unauthenticated'
          return
        }
        state.user = null
        state.status = 'error'
        state.error = action.payload?.message ?? 'Unable to restore session.'
>>>>>>> origin/feature/frontend-integration
      })
      .addCase(login.pending, (state) => {
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload
        state.status = 'authenticated'
        state.error = null
      })
      .addCase(login.rejected, (state, action) => {
        state.user = null
        state.status = 'unauthenticated'
        state.error = action.payload || 'Unable to sign in'
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null
        state.status = 'unauthenticated'
        state.error = null
      })
      .addCase(logout.rejected, (state) => {
        state.user = null
        state.status = 'unauthenticated'
        state.error = null
      })
  },
})

export const { clearSession } = authSlice.actions
export default authSlice.reducer
