import { Property } from '@/types/property';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface PropertiesState {
  items: Property[];
}

const initialState: PropertiesState = {
  items: [],
};

export const propertiesSlice = createSlice({
  name: 'properties',
  initialState,
  reducers: {
    setProperties: (state, action: PayloadAction<Property[]>) => {
      const existingFavIds = new Set(
        state.items.filter((p) => p.isFavorite).map((p) => p.id)
      );
      state.items = action.payload.map((p) => ({
        ...p,
        isFavorite: Boolean(p.isFavorite || existingFavIds.has(p.id)),
      }));
    },
    toggleFavorite: (state, action: PayloadAction<string>) => {
      const property = state.items.find((p) => p.id === action.payload);
      if (property) {
        property.isFavorite = !property.isFavorite;
      }
    },
    clearAllFavorites: (state) => {
      state.items.forEach((p) => {
        p.isFavorite = false;
      });
    },
    addProperty: (state, action: PayloadAction<Property>) => {
      const existingIndex = state.items.findIndex(
        (p) => p.id === action.payload.id
      );
      if (existingIndex !== -1) {
        state.items[existingIndex] = {
          ...state.items[existingIndex],
          ...action.payload,
        };
      } else {
        state.items.unshift(action.payload);
      }
    },
  },
});

export const { setProperties, toggleFavorite, clearAllFavorites, addProperty } = propertiesSlice.actions;
export default propertiesSlice.reducer;
