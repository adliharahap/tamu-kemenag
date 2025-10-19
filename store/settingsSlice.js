import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';

// [BARU] Thunk asinkron untuk mengambil data dari Firestore
export const fetchSettings = createAsyncThunk(
  'settings/fetchSettings',
  async (_, { rejectWithValue }) => {
    // Definisikan pengaturan default jika data di server belum ada
    const defaultSettings = {
        welcomeMessages: ['Kami berkomitmen untuk memberikan pelayanan yang transparan, akuntabel, dan profesional. Silakan isi buku tamu untuk merekam kunjungan Anda.', 'Integritas dan profesionalisme adalah landasan utama dalam setiap aspek layanan kami kepada masyarakat.', 'Melalui digitalisasi, kami berupaya meningkatkan efisiensi dan kemudahan akses bagi seluruh warga.'],
        successMessage: 'Untuk meningkatkan kualitas layanan kami, silakan isi survei pelayanan melalui kode QR di samping.',
        qrLink: 'https://kemenagkotamedan.com',
        showQRCode: true,
        wallpaperDelay: 10,
        wallpapers: [
            'https://images.unsplash.com/photo-1487700160041-babef9c3cb55?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1152',
            'https://images.unsplash.com/photo-1619252584172-a83a949b6efd?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
        ]
    };

    const settingsDocRef = doc(db, 'settings', 'globalConfig');
    
    try {
      const docSnap = await getDoc(settingsDocRef);
      if (docSnap.exists()) {
        return docSnap.data(); // Jika ada, kembalikan datanya
      } else {
        // Jika tidak ada, buat dokumen baru dengan data default
        await setDoc(settingsDocRef, defaultSettings);
        return defaultSettings;
      }
    } catch (error) {
      console.error("Firebase fetch error:", error);
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  data: {
    welcomeMessages: ['Kami berkomitmen untuk memberikan pelayanan yang transparan, akuntabel, dan profesional. Silakan isi buku tamu untuk merekam kunjungan Anda.', 'Integritas dan profesionalisme adalah landasan utama dalam setiap aspek layanan kami kepada masyarakat.', 'Melalui digitalisasi, kami berupaya meningkatkan efisiensi dan kemudahan akses bagi seluruh warga.'],
    wallpapers: [
        'https://images.unsplash.com/photo-1487700160041-babef9c3cb55?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1152',
        'https://images.unsplash.com/photo-1619252584172-a83a949b6efd?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    ],
    wallpaperDelay: 10,
    successMessage: 'Untuk meningkatkan kualitas layanan kami, silakan isi survei pelayanan melalui kode QR di samping.',
    qrLink: 'https://kemenagkotamedan.com',
    showQRCode: true,
  },
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.data = action.payload;
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export default settingsSlice.reducer;
