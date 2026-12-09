"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { auth } from "../../../utils/firebase";
import LogoutModal from "../../../components/LogOutModal";
import { handleLogout } from "../../../utils/handleLogOut";

const HomeIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const ClipboardListIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path d="M12 11h4" />
    <path d="M12 16h4" />
    <path d="M8 11h.01" />
    <path d="M8 16h.01" />
  </svg>
);

const UserIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const SettingsIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const LayoutIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <line x1="3" y1="9" x2="21" y2="9" />
    <line x1="9" y1="21" x2="9" y2="9" />
  </svg>
);

const LogoutIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const navigation = [
  { name: "Dashboard", shortName: "Dashboard", href: "/admin", icon: HomeIcon },
  { name: "Buku Tamu", shortName: "Tamu", href: "/admin/bukutamu", icon: ClipboardListIcon },
  { name: "Pengguna", shortName: "Pengguna", href: "/admin/user", icon: UserIcon },
  { name: "Pengaturan", shortName: "Atur", href: "/admin/settings", icon: SettingsIcon },
  { name: "Halaman Tamu", shortName: "Form", href: "/", icon: LayoutIcon },
];

export default function DashboardLayout({ children }) {
  const [isLogout, setIsLogout] = useState(false);
  const router = useRouter();
  const { user } = useSelector((state) => state.auth);
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      if (!currentUser) {
        router.push("/login");
      }
    });
    return () => unsubscribe();
  }, [router]);

  const userInitial = (user?.name || "A").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#141416]">
      <LogoutModal
        isOpen={isLogout}
        onConfirm={() => handleLogout(router)}
        onClose={() => setIsLogout(false)}
      />

      {user?.status === "verified" && (
        <>
          <header className="sticky top-0 z-40 bg-[#F4F5F7]/95 border-b border-slate-200/80">
            <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-6 h-16 flex items-center justify-between gap-4">
              <Link href="/admin" className="flex items-center gap-2.5 shrink-0">
                <img
                  src="/logo3.png"
                  alt="Logo Kemenag"
                  className="h-8 w-8 rounded-lg object-contain"
                />
                <span className="text-lg font-bold tracking-tight text-[#141416]">
                  Tamu Kemenag
                </span>
              </Link>

              <nav className="hidden md:flex items-center gap-1 bg-white p-1.5 rounded-full border border-slate-200/80">
                {navigation.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? "bg-[#141416] text-white"
                          : "text-slate-600 hover:text-[#141416] hover:bg-slate-100"
                      }`}
                    >
                      {item.name}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <div className="hidden sm:flex items-center gap-2.5 bg-white pl-1.5 pr-3 py-1 rounded-full border border-slate-200/80">
                  {user?.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.name || "Pengguna"}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="h-7 w-7 rounded-full bg-[#141416] text-white text-xs font-semibold flex items-center justify-center">
                      {userInitial}
                    </span>
                  )}
                  <span className="text-xs font-medium text-slate-700 max-w-[120px] truncate">
                    {user?.name || "Admin"}
                  </span>
                </div>

                <button
                  onClick={() => setIsLogout(true)}
                  aria-label="Keluar dari akun"
                  title="Keluar"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-white border border-slate-200/80 text-slate-600 hover:text-red-600 hover:border-red-200 transition-colors"
                >
                  <LogoutIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          </header>

          <main className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-6 pt-5 pb-24 md:pb-10">
            {children}
          </main>

          {/* Navigasi bawah khusus layar mobile agar nyaman dijangkau ibu jari */}
          <nav
            aria-label="Navigasi utama mobile"
            className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
          >
            <div className="grid grid-cols-5 gap-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`min-h-[44px] flex flex-col items-center justify-center rounded-xl px-1 py-1 text-[11px] font-medium transition-colors ${
                      isActive
                        ? "bg-[#141416] text-white"
                        : "text-slate-500 hover:text-[#141416]"
                    }`}
                  >
                    <Icon className="h-4 w-4 mb-0.5" />
                    <span className="truncate max-w-full">{item.shortName}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
