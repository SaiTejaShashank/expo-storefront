import { combineReducers } from '@reduxjs/toolkit';

const appReducer = (state = { ready: true }) => state;

export const rootReducer = combineReducers({
  app: appReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
