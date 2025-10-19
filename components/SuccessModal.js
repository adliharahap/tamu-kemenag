import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';

// Komponen Ikon tidak perlu diubah
const CheckIcon = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const SuccessModal = ({ isOpen, onClose, name }) => {
  const { successMessage, qrLink, showQRCode } = useSelector((state) => state.settings.data);
  const [countdown, setCountdown] = useState(60);

  // Efek 1: Hanya untuk menjalankan timer (interval)
  useEffect(() => {
    // Hanya jalankan timer jika modal terbuka
    if (isOpen) {
      // Reset countdown setiap kali modal dibuka
      setCountdown(60);

      const timer = setInterval(() => {
        // Cukup kurangi countdown, jangan lakukan hal lain
        setCountdown((prevCountdown) => prevCountdown - 1);
      }, 1000);

      // Cleanup function: hentikan timer jika modal ditutup atau komponen unmount
      return () => clearInterval(timer);
    }
  }, [isOpen]); // Hanya bergantung pada isOpen

  // Efek 2: Hanya untuk menangani efek samping ketika countdown selesai
  useEffect(() => {
    // Jika countdown mencapai 0, panggil onClose
    if (countdown <= 0) {
      onClose();
    }
  }, [countdown, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-md transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all duration-300 ease-out md:max-w-3xl
                    ${isOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-4'}`}
      >
        <div className="px-8 py-10">
          <div className="md:flex md:space-x-8 md:items-center">

            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center gap-3 md:justify-start">
                <CheckIcon className="h-8 w-8 flex-shrink-0 text-emerald-500" />
                <h3 className="text-3xl font-bold text-slate-800">
                  Terima Kasih, {name}!
                </h3>
              </div>

              <div className="mt-4 space-y-2 text-slate-600">
                <p>Data kunjungan Anda telah berhasil direkam.</p>
                <p>{successMessage}</p>
              </div>
            </div>

            {showQRCode && (
              <div className="mt-8 flex-shrink-0 text-center md:mt-0">
                <img
                  // [MODIFIKASI] Gunakan link dari Redux
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(qrLink)}`}
                  alt="QR Code Survei Pelayanan"
                  className="mx-auto h-40 w-40 rounded-lg border-4 border-slate-200"
                  onError={(e) => { e.currentTarget.src = "https://placehold.co/160x160/png?text=QR+SURVEY"; }}
                />
                <p className="mt-2 text-xs font-medium text-slate-500">Pindai untuk mengisi survei</p>
              </div>
            )}

          </div>
        </div>

        <div className="flex flex-col-reverse items-center justify-between gap-4 bg-slate-50 px-8 py-4 sm:flex-row">
          <p className="text-xs text-slate-500">
            Akan tertutup dalam <span className="font-bold text-slate-600">{countdown > 0 ? countdown : 0}</span> detik.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-md bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 sm:w-auto"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;