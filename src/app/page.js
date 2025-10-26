'use client';

import { useCallback, useEffect, useState } from 'react';
import AnimatedText from '../../components/AnimatedText';
import GuestForm from '../../components/GuestForm';
import MenuGuest from '../../components/MenuGuest';
import SuccessModal from '../../components/SuccessModal';
import { useSelector } from 'react-redux';
import GuestDataStatusAlert from '../../components/GuestDataStatusAlert';
import LimitReachedAlert from '../../components/LimitReachedAlert';
import LoadingScreen from './LoadingPage';

export default function GuestPage() {
  const { data: settings, status: settingsStatus } = useSelector((state) => state.settings);
  const backgroundImages = [
    'https://streetviewpixels-pa.googleapis.com/v1/thumbnail?cb_client=maps_sv.tactile&w=900&h=600&pitch=-3.538161937591795&panoid=yir4b8Uukd_jtsGAKBN1pQ&yaw=323.0178395330754',
    'https://images.unsplash.com/photo-1619252584172-a83a949b6efd?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  ];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submittedGuestName, setSubmittedGuestName] = useState('');

  const [isGuestAlertOpen, setIsGuestAlertOpen] = useState(false);
  const [isReachLimit, setIsReachLimit] = useState(false);
  const { guestbookCount, limit } = useSelector((state) => state.guestbook);

  useEffect(() => {
    if (guestbookCount === limit) {
      setIsGuestAlertOpen(true);
      setIsReachLimit(true);
    }
    
  }, [guestbookCount]);

  // Fungsi untuk menangani saat form sukses
  const handleFormSuccess = (guestName) => {
    setSubmittedGuestName(guestName);
    setIsModalOpen(true);
  };

  // Fungsi untuk menutup modal
  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSubmittedGuestName('');
  }, []);

  const handleAlertClose = () => {
    setIsGuestAlertOpen(false);
  }

  useEffect(() => {
    // Pastikan wallpapers dan delay sudah ada sebelum menjalankan interval
    if (settings.wallpapers?.length > 0 && settings.wallpaperDelay > 0) {
      const interval = setInterval(() => {
        setCurrentImageIndex(prevIndex => (prevIndex + 1) % settings.wallpapers.length);
      }, settings.wallpaperDelay * 1000); // Gunakan delay dari Redux
  
      return () => clearInterval(interval);
    }
  }, [settings.wallpapers, settings.wallpaperDelay]);

  if (settingsStatus === 'loading' || settingsStatus === 'idle') {
    return <LoadingScreen />;
  }

  return (
    <>
      <MenuGuest />
      
      <SuccessModal 
        isOpen={isModalOpen}
        name={submittedGuestName}
        onClose={handleCloseModal}
      />

      <LimitReachedAlert
        show={isGuestAlertOpen}
        message={"Data sudah melebihi 60.000 data, harap melakukan pembersihan data"}
        onClose={handleAlertClose}
      />
      <style jsx global>{`
        @keyframes slide-in-right {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.8s ease-out forwards;
        }
        @keyframes slide-in-up {
          from { transform: translateY(50px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-in-up {
          animation: slide-in-up 0.8s ease-out forwards;
        }
        @keyframes blink {
          50% { opacity: 0; }
        }
        .animate-blink {
          animation: blink 1s step-end infinite;
        }
      `}</style>
      <main className="relative min-h-screen w-full font-poppins antialiased overflow-x-hidden">
        <div className="absolute inset-0">
          {(settings.wallpapers || []).map((src, index) => (
            <img
              key={index}
              src={src}
              alt="Latar Belakang Gedung Pemerintahan"
              className={`h-full w-full object-cover absolute inset-0 transition-opacity duration-[2000ms] ease-in-out ${index === currentImageIndex ? 'opacity-100' : 'opacity-0'}`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/70 via-slate-900/50 to-transparent"></div>
        </div>
        <div className="relative z-10 flex min-h-screen">
          <div className="hidden lg:flex lg:w-1/2 flex-col justify-center p-12 text-white">
            <div className="max-w-md">
              <img src="/logo3.png" alt="Logo Kemenag Putih" className="w-auto h-16 mb-6 animate-slide-in-up  duration-1000" />
              <h1 className="text-4xl font-bold tracking-tight animate-slide-in-up duration-1000" style={{ animationDelay: '0.2s' }}>
                Selamat Datang di Kantor Kementerian Agama
              </h1>
              <AnimatedText />
            </div>
          </div>
          <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-12">
            <div className="w-full max-w-md animate-slide-in-right">
              <GuestForm onFormSuccess={handleFormSuccess} isReachLimit={isReachLimit} setAlertLimit={() => setIsGuestAlertOpen(true)} />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

