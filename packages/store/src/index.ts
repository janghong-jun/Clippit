import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './makeStore';

export { makeStore } from './makeStore';
export type { AppStore, AppDispatch, RootState } from './makeStore';

export * from './slices/authSlice';
export * from './slices/categoriesSlice';
export * from './slices/linksSlice';
export * from './thunks/categoriesThunks';
export * from './thunks/linksThunks';
export * from './thunks/dashboardThunks';
export * from './thunks/authThunks';
export type { AppThunkExtra } from './thunkExtra';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
