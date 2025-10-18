import React, { useState, useEffect } from 'react';

const AlertIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
);

const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

function LimitReachedAlert({ show, message, onClose }) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  return (
    <div
      className={`
        fixed top-5 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4
        transition-all duration-500 ease-in-out
        ${show ? 'translate-y-0 opacity-100' : '-translate-y-20 opacity-0'}
        ${show ? 'pointer-events-auto' : 'pointer-events-none'}
      `}
    >
      <div className="flex items-center justify-between gap-4 p-4 rounded-lg shadow-2xl bg-red-600 text-white font-['Poppins']" role="alert">
        <div className="flex items-center gap-3">
          <AlertIcon />
          <p className="font-medium text-sm">{message}</p>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-full hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
          aria-label="Close"
        >
          <CloseIcon />
        </button>
      </div>
    </div>
  );
}

export default LimitReachedAlert;
