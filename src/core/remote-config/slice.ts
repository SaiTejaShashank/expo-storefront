import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { remoteConfigDefaults } from './defaults';
import type { RemoteConfig } from './schema';

export type RemoteConfigState = {
  config: RemoteConfig;
};

const initialState: RemoteConfigState = {
  config: remoteConfigDefaults,
};

const remoteConfigSlice = createSlice({
  name: 'remoteConfig',
  initialState,
  reducers: {
    hydrateRemoteConfig(state, action: PayloadAction<RemoteConfig>) {
      state.config = action.payload;
    },
  },
});

export const { hydrateRemoteConfig } = remoteConfigSlice.actions;
export const remoteConfigReducer = remoteConfigSlice.reducer;
