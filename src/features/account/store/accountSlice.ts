import { createSlice } from '@reduxjs/toolkit';

import type { UserProfile } from '../domain/models';
import { fetchAccountProfile } from './accountThunks';

export type AccountRequestStatus = 'idle' | 'loading' | 'content' | 'error' | 'notFound';

export type AccountState = {
  profile: UserProfile | null;
  status: AccountRequestStatus;
  error: string | null;
  requestId: string | null;
  profileId: number | null;
};

const initialState: AccountState = {
  profile: null,
  status: 'idle',
  error: null,
  requestId: null,
  profileId: null,
};

const accountSlice = createSlice({
  name: 'account',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAccountProfile.pending, (state, action) => {
        state.status = 'loading';
        state.error = null;
        state.requestId = action.meta.requestId;
        state.profileId = action.meta.arg.profileId;

        if (state.profile?.id !== action.meta.arg.profileId) {
          state.profile = null;
        }
      })
      .addCase(fetchAccountProfile.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) {
          return;
        }

        state.profile = action.payload;
        state.status = 'content';
        state.error = null;
        state.profileId = action.payload.id;
      })
      .addCase(fetchAccountProfile.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) {
          return;
        }

        if (action.meta.aborted || action.payload?.code === 'cancelled') {
          state.status = state.profile ? 'content' : 'idle';
          return;
        }

        state.profile = null;
        state.status = action.payload?.code === 'notFound' ? 'notFound' : 'error';
        state.error = action.payload?.message ?? 'Something went wrong';
      });
  },
});

export const accountReducer = accountSlice.reducer;
