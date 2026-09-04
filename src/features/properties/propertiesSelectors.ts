import type { RootState } from '@/store';

export const selectAllProperties = (state: RootState) =>
  state.properties.items;

export const selectFavoriteProperties = (state: RootState) =>
  state.properties.items.filter((p) => p.isFavorite);
