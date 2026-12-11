import { configureStore } from '@reduxjs/toolkit';
import spritesReducer from './spritesSlice';
import blocksReducer from './blocksSlice';

export const store = configureStore({
  reducer: {
    sprites: spritesReducer,
    blocks: blocksReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
