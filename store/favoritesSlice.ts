import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { saveFavoriteToServer } from "../lib/api";

type FavoritesState = {
  ids: string[];
  error: string | null;
};

const initialState: FavoritesState = { ids: [], error: null };

export const toggleFavorite = createAsyncThunk(
  "favorites/toggle",
  async (arg: { id: string; favorite: boolean }) => {
    await saveFavoriteToServer(arg.id, arg.favorite);
  }
);

function flip(state: FavoritesState, id: string) {
  state.ids = state.ids.includes(id)
    ? state.ids.filter((x) => x !== id)
    : [...state.ids, id];
}

const favoritesSlice = createSlice({
  name: "favorites",
  initialState,
  reducers: {
    setFavorites(state, action: PayloadAction<string[]>) {
      state.ids = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Optimistic update: change the screen first
      .addCase(toggleFavorite.pending, (state, action) => {
        flip(state, action.meta.arg.id);
        state.error = null;
      })
      // Rollback: the "server" said no, so undo
      .addCase(toggleFavorite.rejected, (state, action) => {
        flip(state, action.meta.arg.id);
        state.error = "Could not save. Your change was undone.";
      });
  },
});

export const { setFavorites, clearError } = favoritesSlice.actions;
export default favoritesSlice.reducer;