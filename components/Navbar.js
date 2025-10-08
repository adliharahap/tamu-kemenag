'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

const Navbar = () => {
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isProfileOpen, setProfileOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const user = {
    name: 'Pegawai Kemenag',
    email: 'pegawai@kemenag.go.id',
    imageUrl: 'https://placehold.co/150x150/22c55e/FFFFFF?text=P',
  };

  const profileMenuRef = useRef(null);

  // Effect untuk menutup dropdown profil saat klik di luar area
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleMobileMenu = () => setMobileMenuOpen(!isMobileMenuOpen);
  const toggleProfileMenu = () => setProfileOpen(!isProfileOpen);

  return (
    <nav className="bg-white shadow-md fixed w-full z-20 top-0 start-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo dan Brand */}
          <div className="flex-shrink-0">
            <Link href="https://kemenagkotamedan.com" className="flex items-center space-x-3">
              <img
                src="/Logo-Web.png"
                alt="Logo Kemenag"
                className="h-[3rem] w-auto"
                onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/200x50/FFFFFF/000000?text=Logo'; }}
              />
            </Link>
          </div>

          {/* Menu Desktop */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <Link href="/" className="text-gray-900 hover:text-[#008080] hover:text-[0.95rem] px-3 py-2 rounded-md text-md font-medium transition-all ease-in-out duration-300">
                Beranda
              </Link>
              <Link href="/layanan" className="text-gray-900 hover:text-[#008080] hover:text-[0.95rem] px-3 py-2 rounded-md text-md font-medium transition-all ease-in-out duration-300">
                Layanan
              </Link>
              <Link href="/kontak" className="text-gray-900 hover:text-[#008080] hover:text-[0.95rem] px-3 py-2 rounded-md text-md font-medium transition-all ease-in-out duration-300">
                Kontak
              </Link>
            </div>
          </div>

          {/* Bagian Kanan: Tombol Login atau Profil User */}
          <div className="hidden md:block">
            {isLoggedIn ? (
              <div className="ml-4 relative" ref={profileMenuRef}>
                <div>
                  <button onClick={toggleProfileMenu} className="max-w-xs bg-gray-800 rounded-full flex items-center text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white">
                    <span className="sr-only">Buka menu user</span>
                    <img
                      className="h-10 w-10 rounded-full"
                      src={user.imageUrl}
                      alt="Foto Profil"
                    />
                  </button>
                </div>
                {isProfileOpen && (
                  <div className="origin-top-right absolute right-0 mt-2 w-64 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none">
                    <div className="px-4 py-3">
                      <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                      <p className="text-sm text-gray-500 truncate">{user.email}</p>
                    </div>
                    <div className="border-t border-gray-100"></div>
                    <Link href="/profil" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                      Profil Saya
                    </Link>
                    <div className="border-t border-gray-100"></div>
                    <button
                      onClick={() => { setIsLoggedIn(false); setProfileOpen(false); }}
                      className="w-full text-left block px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setIsLoggedIn(true)}
                className="ml-4 px-4 py-2 rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700 transition-colors"
              >
                Sign In
              </button>
            )}
          </div>

          {/* Tombol Hamburger Menu (Mobile) dengan Animasi */}
          <div className="-mr-2 flex md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 focus:outline-none"
              aria-controls="mobile-menu"
              aria-expanded={isMobileMenuOpen}
            >
              <span className="sr-only">Buka menu utama</span>
              <div className="w-6 h-4 flex flex-col justify-between items-center relative cursor-pointer">
                <span
                  className={`block h-0.5 w-full bg-gray-600 transform transition duration-300 ease-in-out ${isMobileMenuOpen ? 'rotate-45 translate-y-[3px]' : ''}`}
                ></span>
                <span
                  className={`block h-0.5 w-full bg-gray-600 transition-opacity duration-300 ease-in-out ${isMobileMenuOpen ? 'opacity-0' : 'opacity-100'}`}
                ></span>
                <span
                  className={`block h-0.5 w-full bg-gray-600 transform transition duration-300 ease-in-out ${isMobileMenuOpen ? '-rotate-45 -translate-y-[11px]' : ''}`}
                ></span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Konten Menu Mobile dengan Animasi Slide-Down */}
      <div
        className={`md:hidden transition-all duration-500 ease-in-out overflow-hidden ${isMobileMenuOpen ? 'max-h-screen' : 'max-h-0'}`}
        id="mobile-menu"
      >
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          <Link href="/" onClick={toggleMobileMenu} className="text-gray-600 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium">Beranda</Link>
          <Link href="/layanan" onClick={toggleMobileMenu} className="text-gray-600 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium">Layanan</Link>
          <Link href="/kontak" onClick={toggleMobileMenu} className="text-gray-600 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium">Kontak</Link>
        </div>

        {/* Bagian Profil di Menu Mobile */}
        <div className="pt-4 pb-3 border-t border-gray-200">
          {isLoggedIn ? (
            <div>
              <div className="flex items-center px-5">
                <div className="flex-shrink-0">
                  <img className="h-10 w-10 rounded-full" src={user.imageUrl} alt="Foto Profil" />
                </div>
                <div className="ml-3">
                  <div className="text-base font-medium text-gray-800">{user.name}</div>
                  <div className="text-sm font-medium text-gray-500">{user.email}</div>
                </div>
              </div>
              <div className="mt-3 px-2 space-y-1">
                <Link href="/profil" onClick={toggleMobileMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100">Profil Saya</Link>
                <button onClick={() => { setIsLoggedIn(false); toggleMobileMenu(); }} className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-red-600 hover:text-white hover:bg-red-600">
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <div className="px-2">
              <button onClick={() => { setIsLoggedIn(true); toggleMobileMenu(); }} className="w-full text-center px-4 py-2 rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700">
                Sign In
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
