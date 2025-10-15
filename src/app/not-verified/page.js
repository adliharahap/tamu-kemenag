"use client";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "../../../utils/firebase";
import Navbar from "../../../components/Navbar";

export default function NotVerifiedPage() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/login");
    } catch (error) {
      console.error("Error signing out:", error);
      // In a real app, you might want to show a more user-friendly error message
      alert("Gagal keluar: " + error.message);
    }
  };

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
