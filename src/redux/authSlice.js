import { createSlice } from '@reduxjs/toolkit'
const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, ready: false },
  reducers: {
    loggedIn(state, action) {
      state.user = action.payload
      state.ready = true
    },
    restored(state, action) {
      state.user = action.payload || null
      state.ready = true
    },
    loggedOut(state) {
      state.user = null
    },
  },
})

export const { loggedIn, restored, loggedOut } = authSlice.actions
export default authSlice.reducer
