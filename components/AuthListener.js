"use client";

import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setUser, clearUser } from "../store/authSlice";
import { onAuthStateChanged } from "firebase/auth";
import { usePathname, useRouter } from "next/navigation";
import { auth, db } from "../utils/firebase";
import { collection, doc, getCountFromServer, getDoc, getDocs, query, serverTimestamp, setDoc, where, writeBatch } from "firebase/firestore";
import { setGuestbookCount } from "../store/guestBookLengthSlice";
import { fetchSettings } from "../store/settingsSlice";

// --- FUNGSI BARU: Logika untuk pembersihan otomatis ---
const runAutomatedCleanup = async () => {
  console.log("Memeriksa apakah perlu dilakukan pembersihan database...");

  const metadataRef = doc(db, "internal_metadata", "cleanup_tracker");
  const CLEANUP_INTERVAL_HOURS = 24; // Jalankan pembersihan maksimal sekali setiap 24 jam

  try {
    const metadataSnap = await getDoc(metadataRef);
    if (metadataSnap.exists()) {
      const lastRun = metadataSnap.data().lastRun?.toDate();
      if (lastRun) {
        const hoursSinceLastRun = (new Date() - lastRun) / (1000 * 60 * 60);
        if (hoursSinceLastRun < CLEANUP_INTERVAL_HOURS) {
          console.log(`Pembersihan terakhir dilakukan ${hoursSinceLastRun.toFixed(1)} jam yang lalu. Melewatkan.`);
          return;
        }
      }
    }

    console.log("Memulai proses pembersihan data lama...");
    const batch = writeBatch(db);
    let deletedCount = 0;

    // Tentukan tanggal batas untuk setiap koleksi
    const now = new Date();
    const countersCutoff = new Date(now);
    countersCutoff.setDate(now.getDate() - 7); // Hapus 'counters' yang lebih tua dari 7 hari

    const dailyStatsCutoff = new Date(now);
    dailyStatsCutoff.setMonth(now.getMonth() - 6); // Hapus 'statistik_harian' yang lebih tua dari 6 bulan

    const weeklyStatsCutoff = new Date(now);
    weeklyStatsCutoff.setFullYear(now.getFullYear() - 1); // Hapus 'statistik_mingguan' yang lebih tua dari 1 tahun
    
    // --- PERUBAHAN: Tambahkan tanggal batas untuk statistik bulanan ---
    const monthlyStatsCutoff = new Date(now);
    monthlyStatsCutoff.setFullYear(now.getFullYear() - 2); // Hapus 'statistik_bulanan' yang lebih tua dari 2 tahun

    // Fungsi helper untuk memformat tanggal ke string ID dokumen
    const getDocIdString = (date) => date.toISOString().split('T')[0];
    const getMonthlyDocIdString = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

    // Query untuk dokumen lama di setiap koleksi
    const oldCountersQuery = query(collection(db, "counters"), where("__name__", "<", getDocIdString(countersCutoff)));
    const oldDailyStatsQuery = query(collection(db, "statistik_harian"), where("__name__", "<", getDocIdString(dailyStatsCutoff)));
    const weeklyCutoffYear = weeklyStatsCutoff.getFullYear();
    const oldWeeklyStatsQuery = query(collection(db, "statistik_mingguan"), where("tahun", "<", weeklyCutoffYear));
    // --- PERUBAHAN: Tambahkan query untuk statistik bulanan ---
    const oldMonthlyStatsQuery = query(collection(db, "statistik_bulanan"), where("__name__", "<", getMonthlyDocIdString(monthlyStatsCutoff)));
    
    const [countersSnap, dailyStatsSnap, weeklyStatsSnap, monthlyStatsSnap] = await Promise.all([
      getDocs(oldCountersQuery),
      getDocs(oldDailyStatsQuery),
      getDocs(oldWeeklyStatsQuery),
      getDocs(oldMonthlyStatsQuery) // --- PERUBAHAN: Tambahkan ke Promise.all
    ]);

    countersSnap.forEach(doc => { batch.delete(doc.ref); deletedCount++; });
    dailyStatsSnap.forEach(doc => { batch.delete(doc.ref); deletedCount++; });
    weeklyStatsSnap.forEach(doc => { batch.delete(doc.ref); deletedCount++; });
    monthlyStatsSnap.forEach(doc => { batch.delete(doc.ref); deletedCount++; }); // --- PERUBAHAN: Tambahkan ke batch delete

    if (deletedCount > 0) {
      await batch.commit();
      console.log(`Pembersihan berhasil: ${deletedCount} dokumen lama telah dihapus.`);
    } else {
      console.log("Tidak ada dokumen lama yang perlu dihapus.");
    }

    // Perbarui timestamp terakhir pembersihan
    await setDoc(metadataRef, { lastRun: serverTimestamp() });

  } catch (error) {
    console.error("Gagal melakukan pembersihan otomatis:", error);
  }
};



export default function AuthListener({ children }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    dispatch(fetchSettings());
  }, [dispatch]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        if (currentUser) {
          const userRef = doc(db, "users", currentUser.uid);
          const docSnap = await getDoc(userRef);
          let userData;
          let isNewUser = false;

          if (!docSnap.exists()) {
            // 🆕 User baru → simpan ke Firestore
            isNewUser = true;
            userData = {
              uid: currentUser.uid,
              name: currentUser.displayName || "Unknown User",
              email: currentUser.email || "Unknown Email",
              photoURL:
                currentUser.photoURL ||
                `https://placehold.co/150x150/22c55e/FFFFFF?text=${encodeURIComponent(
                  currentUser.displayName || "Kemenag"
                )}`,
              role: "user",
              status: "not verified",
              registeredAt: serverTimestamp(),
            };

            await setDoc(userRef, userData);
          } else {
            userData = docSnap.data();
          }

          const serializableUserData = {
            ...userData,
            registeredAt: userData.registeredAt?.toDate
              ? userData.registeredAt.toDate().toISOString()
              : new Date().toISOString(),
          };

          dispatch(setUser(serializableUserData));

          // Sinkronkan session cookie server untuk Next.js Proxy
          try {
            const idToken = await currentUser.getIdToken();
            await fetch("/api/auth/session", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ idToken }),
            });
          } catch (sessionError) {
            console.error("Gagal menyinkronkan session cookie:", sessionError);
          }

          // ⚙️ Langsung redirect jika belum verified ATAU user baru
          if (isNewUser || userData.status !== "verified") {
            router.replace("/not-verified");
            return; // 🚫 hentikan eksekusi biar nggak render halaman utama
          }

          if (userData.role === 'admin' ||userData.role === 'owner') {
            runAutomatedCleanup(); // Tidak perlu 'await' agar tidak memblokir UI
          }

          // Setelah user terverifikasi, ambil jumlah data tamu
          try {
            const guestbookCollection = collection(db, "tamu");
            const snapshot = await getCountFromServer(guestbookCollection);
            const count = snapshot.data().count;

            dispatch(setGuestbookCount(count));
          } catch (countError) {
            console.error("Gagal mengambil jumlah tamu:", countError);
          }

        } else {
          dispatch(clearUser());
          try {
            await fetch("/api/auth/session", { method: "DELETE" });
          } catch (sessionError) {
            console.error("Gagal menghapus session cookie:", sessionError);
          }
          if (pathname !== "/login") {
            router.replace("/login");
          }
          return;
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        // Selesai cek auth
        setCheckingAuth(false);
      }
    });

    return () => unsubscribe();
  }, [dispatch, router, pathname]);

  // if (checkingAuth) {
  //   return (
  //     <div className="flex justify-center items-center min-h-screen bg-gray-50 text-gray-600">
  //       <div className="animate-pulse text-lg font-medium">
  //         Memeriksa akun kamu...
  //       </div>
  //     </div>
  //   );
  // }

  return children;
}
