import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { saveFavoriteToServer } from "../lib/api";

type FavoritesState = {
  ids: number[];
  error: string | null;
};

const initialState: FavoritesState = { ids: [], error: null };

// The "save to server" job
export const toggleFavorite = createAsyncThunk(
  "favorites/toggle",
  async (arg: { id: number; favorite: boolean }) => {
    await saveFavoriteToServer(arg.id, arg.favorite);
  }
);

// Adds the id if missing, removes it if present
function flip(state: FavoritesState, id: number) {
  state.ids = state.ids.includes(id)
    ? state.ids.filter((x) => x !== id)
    : [...state.ids, id];
}

const favoritesSlice = createSlice({
  name: "favorites",
  initialState,
  reducers: {
    setFavorites(state, action: PayloadAction<number[]>) {
      state.ids = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // OPTIMISTIC UPDATE: change the screen immediately, before the server answers
      .addCase(toggleFavorite.pending, (state, action) => {
        flip(state, action.meta.arg.id);
        state.error = null;
      })
      // ROLLBACK: the server said no, so undo the change
      .addCase(toggleFavorite.rejected, (state, action) => {
        flip(state, action.meta.arg.id);
        state.error = "Could not save. Your change was undone.";
      });
  },
});

export const { setFavorites, clearError } = favoritesSlice.actions;
export default favoritesSlice.reducer;