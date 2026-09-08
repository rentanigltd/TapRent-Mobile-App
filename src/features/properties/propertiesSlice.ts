import { MOCK_PROPERTIES } from '@/mock/properties';
import { Property } from '@/types/property';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface PropertiesState {
  items: Property[];
}

const initialState: PropertiesState = {
  items: MOCK_PROPERTIES,
};

export const propertiesSlice = createSlice({
  name: 'properties',
  initialState,
  reducers: {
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
      state.items.unshift(action.payload);
    },
  },
});

export const { toggleFavorite, clearAllFavorites, addProperty } = propertiesSlice.actions;
export default propertiesSlice.reducer;
