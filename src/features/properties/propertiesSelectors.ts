import type { RootState } from '@/store';
import { createSelector } from '@reduxjs/toolkit';

export const selectAllProperties = (state: RootState) =>
  state.properties.items;

export const selectFavoriteProperties = createSelector(
  [selectAllProperties],
  (items) => items.filter((p) => p.isFavorite)
);
