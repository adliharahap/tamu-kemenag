'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSelector, useDispatch } from 'react-redux';
import { handleLogout } from '../utils/handleLogOut';
import { useRouter } from 'next/navigation';
// import { logoutAction } from '../path/to/your/authSlice';

// --- Komponen Ikon (Heroicons) ---
const DashboardIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
  </svg>
);

const SignOutIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
  </svg>
);

const MenuGuest = () => {
  const [isMenuOpen, setMenuOpen] = useState(false);
  const { user, loading } = useSelector((state) => state.auth);
  const route = useRouter();
  // const dispatch = useDispatch();

  const menuRef = useRef(null);
  const isLoggedIn = !loading && user;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleMenu = () => setMenuOpen(!isMenuOpen);

  return (
    <nav className="fixed w-full z-20 top-0 start-0 bg-white/80 md:bg-transparent">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Kiri: Logo */}
          <div className="flex-shrink-0">
            <Link href="https://kemenagkotamedan.com" className="flex items-center">
              <img
                src="/Logo-Web.png"
                alt="Logo Kemenag"
                className="h-10 w-auto"
                onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/200x50/FFFFFF/000000?text=Logo'; }}
              />
            </Link>
          </div>

          {/* Kanan: Hamburger Menu */}
          <div className="flex items-center">
            {isLoggedIn ? (
              <div className="relative" ref={menuRef}>
                {/* Tombol Pemicu Dropdown (Hamburger dengan Animasi) */}
                <button 
                  onClick={toggleMenu} 
                  className="relative h-10 w-10 flex items-center justify-center rounded-full focus:outline-none cursor-pointer hover:scale-110 duration-300 transition-all"
                  aria-expanded={isMenuOpen}
                  aria-label="Buka menu"
                >
                  <div className="space-y-1.5">
                    <span className={`block h-0.5 w-6 bg-gray-900 rounded-full transition-transform duration-300 ease-in-out ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
                    <span className={`block h-0.5 w-6 bg-gray-900 rounded-full transition-opacity duration-300 ease-in-out ${isMenuOpen ? 'opacity-0' : ''}`}></span>
                    <span className={`block h-0.5 w-6 bg-gray-900 rounded-full transition-transform duration-300 ease-in-out ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
                  </div>
                </button>
                
                {/* Konten Dropdown */}
                {isMenuOpen && (
                  <div className="origin-top-right absolute right-0 mt-2 w-64 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5">
                    {/* Header Info Profil */}
                    <div className="flex items-center gap-4 px-4 py-3">
                      <img
                        className="h-12 w-12 rounded-full object-cover flex-shrink-0"
                        src={user?.photoURL || 'https://placehold.co/48x48/E2E8F0/4A5568?text=U'}
                        alt="Foto Profil"
                      />
                      {/* FIX: Tambahkan flex-1 dan min-w-0 agar truncate berfungsi */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user?.name || 'Nama Pengguna Sangat Panjang Sekali'}</p>
                        <p className="text-sm text-gray-500 truncate">{user?.email || 'emailpenggunayangpanjangsekali@example.com'}</p>
                      </div>
                    </div>
                    
                    <div className="border-t border-gray-100"></div>

                    {/* Menu Item */}
                    <div className="py-1">
                      <Link 
                        href="/admin" 
                        onClick={() => setMenuOpen(false)} 
                        className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <DashboardIcon className="h-5 w-5 text-gray-500" />
                        <span>Go to Dashboard</span>
                      </Link>
                      <button
                        onClick={() => {handleLogout(route)}}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <SignOutIcon className="h-5 w-5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="text-sm font-medium bg-green-700 px-5 py-2 rounded-full text-white hover:text-slate-200">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default MenuGuest;