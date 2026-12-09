import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import categoriesReducer from './slices/categoriesSlice';
import dashboardReducer from './slices/dashboardSlice';
import linksReducer from './slices/linksSlice';
import type { AppThunkExtra } from './thunkExtra';

export function makeStore(extra: AppThunkExtra) {
  return configureStore({
    reducer: {
      auth: authReducer,
      categories: categoriesReducer,
      links: linksReducer,
      dashboard: dashboardReducer,
    },
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({
        thunk: { extraArgument: extra },
      }),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
