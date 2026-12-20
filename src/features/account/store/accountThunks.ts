import { createAsyncThunk } from '@reduxjs/toolkit';

import type { Container } from '@/app-di/types';
import { isAppError, type AppErrorCode } from '@/core/errors/appError';
import type { RootState } from '@/core/store/rootReducer';

import type { UserProfile } from '../domain/models';
import { profileFromCache } from './accountSlice';

export type AccountThunkConfig = {
  extra: Container;
  state: RootState;
  rejectValue: { code: AppErrorCode; message: string };
};

export type FetchAccountProfileArg = {
  profileId: number;
};

function toRejectValue(error: unknown): { code: AppErrorCode; message: string } {
  if (isAppError(error)) {
    return { code: error.code, message: error.message };
  }

  return { code: 'unknown', message: 'Something went wrong' };
}

export const fetchAccountProfile = createAsyncThunk<
  UserProfile,
  FetchAccountProfileArg,
  AccountThunkConfig
>(
  'account/fetchProfile',
  async ({ profileId }, { extra, signal, rejectWithValue, dispatch, requestId }) => {
    const cached = extra.peekAccountProfile(profileId);

    if (cached) {
      dispatch(profileFromCache({ requestId, profile: cached }));
    }

    try {
      return await extra.getCurrentUserProfile(profileId, { signal });
    } catch (error) {
      return rejectWithValue(toRejectValue(error));
    }
  },
);
