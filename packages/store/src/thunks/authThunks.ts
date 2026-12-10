import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AppThunkExtra } from '../thunkExtra';

function rejectMessage(result: { ok: false; error: { message: string } }): never {
  throw new Error(result.error.message);
}

export const deleteAccount = createAsyncThunk<void, void, { extra: AppThunkExtra }>(
  'auth/deleteAccount',
  async (_, { extra }) => {
    const result = await extra.auth.deleteAccount();
    if (!result.ok) rejectMessage(result);
  }
);
