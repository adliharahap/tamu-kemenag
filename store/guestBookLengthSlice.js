import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  guestbookCount: 0,
  limit: 60000,
};

const guestbookSlice = createSlice({
  name: 'guestbook',
  initialState,
  reducers: {
    setGuestbookCount: (state, action) => {
      state.guestbookCount = action.payload;
    },
    // Opsi: Tambahkan ini untuk update UI secara real-time tanpa fetch ulang
    incrementGuestbookCount: (state) => {
      state.guestbookCount += 1;
    },
  },
});

export const { setGuestbookCount, incrementGuestbookCount } = guestbookSlice.actions;

export default guestbookSlice.reducer;