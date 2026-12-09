"use client";

import { useRouter } from "next/navigation";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore"; // Impor getDoc
import Navbar from "../../../components/Navbar";
import { useState, useEffect } from "react";
import { auth, db } from "../../../utils/firebase";

// Komponen Loading sederhana untuk ditampilkan selama pengecekan
const LoadingComponent = () => (
  <div className="flex justify-center items-center min-h-screen bg-gray-50 text-gray-600">
    <div className="text-lg font-medium">
      Memeriksa status akun...
    </div>
  </div>
);

export default function NotVerifiedPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true); // State untuk mengontrol tampilan loading

  // --- EFEK UNTUK MEMERIKSA STATUS LOGIN DAN VERIFIKASI ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // --- LOGIKA BARU: Cek status verifikasi di Firestore ---
        try {
          const userRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(userRef);

          if (docSnap.exists() && docSnap.data().status === "verified") {
            // Jika user SUDAH terverifikasi, mereka tidak seharusnya di sini.
            // Redirect ke halaman admin/dashboard utama.
            router.replace("/admin"); 
          } else {
            // Jika user belum terverifikasi (atau dokumennya belum ada),
            // biarkan mereka tetap di halaman ini.
            setIsLoading(false);
          }
        } catch (error) {
            console.error("Gagal memeriksa status verifikasi:", error);
            // Jika terjadi error, untuk keamanan, kita logout saja.
            await signOut(auth);
            await fetch("/api/auth/session", { method: "DELETE" });
            router.replace("/login");
        }
      } else {
        // Jika tidak ada user sama sekali, paksa redirect ke halaman login
        router.replace("/login");
      }
    });

    // Cleanup listener saat komponen tidak lagi digunakan
    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      await fetch("/api/auth/session", { method: "DELETE" });
      router.push("/login");
    } catch (error) {
      console.error("Error signing out:", error);
      alert("Gagal keluar: " + error.message);
    }
  };

  // Selama pengecekan auth berjalan, tampilkan layar loading
  if (isLoading) {
    return <LoadingComponent />;
  }

  // Jika sudah selesai loading dan ada user (yang belum terverifikasi), tampilkan konten halaman
  return (
    <>
      <Navbar />
      <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-lg p-8 text-center transform transition-all hover:shadow-xl">
          {/* Warning Icon */}
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-5">
            <svg
              className="h-10 w-10 text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>

          {/* Title and Message */}
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Akun Belum Terverifikasi
          </h1>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Akun Anda sedang dalam peninjauan atau belum diverifikasi. Silakan hubungi admin untuk mempercepat proses verifikasi agar dapat mengakses sistem.
          </p>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full bg-indigo-600 text-white font-semibold px-6 py-3 rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-transform transform hover:scale-105 duration-300 ease-in-out"
          >
            Kembali ke Halaman Login
          </button>
        </div>
      </div>
    </>
  );
}

