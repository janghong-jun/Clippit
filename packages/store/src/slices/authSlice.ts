import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type AuthViewState = {
  userId: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  status: 'idle' | 'loading' | 'authenticated' | 'anonymous';
};

const initialState: AuthViewState = {
  userId: null,
  displayName: null,
  avatarUrl: null,
  status: 'idle',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthLoading(state) {
      state.status = 'loading';
    },
    setSession(
      state,
      action: PayloadAction<{
        userId: string;
        displayName: string | null;
        avatarUrl: string | null;
      } | null>
    ) {
      if (!action.payload) {
        state.userId = null;
        state.displayName = null;
        state.avatarUrl = null;
        state.status = 'anonymous';
        return;
      }
      state.userId = action.payload.userId;
      state.displayName = action.payload.displayName;
      state.avatarUrl = action.payload.avatarUrl;
      state.status = 'authenticated';
    },
  },
});

export const { setAuthLoading, setSession } = authSlice.actions;
export default authSlice.reducer;
