"use client";

import { useState } from 'react';
import Link from 'next/link';

const Navbar = () => {
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => setMobileMenuOpen(!isMobileMenuOpen);

  return (
    <nav className="fixed w-full bg-white z-20 top-0 start-0 border-b border-gray-200">
      <div className="w-full px-4 sm:px-6 lg:px-8">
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

          {/* Navigasi Desktop */}
          <div className="hidden md:flex md:items-center md:space-x-8">
             <Link href="/" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-base font-medium">Beranda</Link>
             <Link href="https://kemenagkotamedan.com/layanan/" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-base font-medium">Layanan</Link>
          </div>

          {/* Tombol Hamburger Menu (Mobile) dengan Animasi */}
          <div className="flex items-center md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 focus:outline-none"
              aria-controls="mobile-menu"
              aria-expanded={isMobileMenuOpen}
            >
              <span className="sr-only">Buka menu utama</span>
              <div className="w-6 h-4 flex flex-col justify-between items-center relative cursor-pointer">
                <span
                  className={`block h-0.5 w-full bg-gray-600 transform transition duration-300 ease-in-out ${isMobileMenuOpen ? 'rotate-45 translate-y-[7px]' : ''}`}
                ></span>
                <span
                  className={`block h-0.5 w-full bg-gray-600 transition-opacity duration-300 ease-in-out ${isMobileMenuOpen ? 'opacity-0' : 'opacity-100'}`}
                ></span>
                <span
                  className={`block h-0.5 w-full bg-gray-600 transform transition duration-300 ease-in-out ${isMobileMenuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`}
                ></span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Konten Menu Mobile dengan Animasi Slide-Down */}
      <div
        className={`md:hidden transition-all duration-500 ease-in-out overflow-hidden ${isMobileMenuOpen ? 'max-h-screen border-t' : 'max-h-0'}`}
        id="mobile-menu"
      >
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          <Link href="/" onClick={toggleMobileMenu} className="text-gray-600 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium">Beranda</Link>
          <Link href="https://kemenagkotamedan.com/layanan/" onClick={toggleMobileMenu} className="text-gray-600 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium">Layanan</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
