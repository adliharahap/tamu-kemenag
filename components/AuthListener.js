"use client";

import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setUser, clearUser } from "../store/authSlice";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { auth, db } from "../utils/firebase";
import { collection, doc, getCountFromServer, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { setGuestbookCount } from "../store/guestBookLengthSlice";

export default function AuthListener({ children }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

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

          // ⚙️ Langsung redirect jika belum verified ATAU user baru
          if (isNewUser || userData.status !== "verified") {
            router.replace("/not-verified");
            return; // 🚫 hentikan eksekusi biar nggak render halaman utama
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
          router.replace("/login");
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
  }, [dispatch, router]);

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
