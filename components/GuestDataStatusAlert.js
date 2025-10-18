import React, { useState, useEffect } from 'react';

// --- Komponen Ikon SVG ---
const WarningIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
    </svg>
);

const DangerIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
    </svg>
);

// --- Komponen Utama Alert ---
function GuestDataStatusAlert({ status, totalGuests, onClearData}) {
    if (!status || status.level === 'normal') {
        return null;
    }

    // Konfigurasi untuk setiap level status
    const alertConfig = {
        warning: {
            Icon: WarningIcon,
            classes: "bg-orange-100 border-orange-400 text-orange-700",
            buttonClasses: "bg-orange-500 hover:bg-orange-600 focus:ring-orange-400",
        },
        danger: {
            Icon: DangerIcon,
            classes: "bg-red-100 border-red-400 text-red-700",
            buttonClasses: "bg-red-500 hover:bg-red-600 focus:ring-red-400",
        },
        critical: {
            Icon: DangerIcon,
            classes: "bg-red-100 border-red-400 text-red-700",
            buttonClasses: "bg-red-600 hover:bg-red-700 focus:ring-red-500",
        }
    };

    const config = alertConfig[status.level];
    const { Icon, classes, buttonClasses } = config;

    return (
        // Responsif: flex-col di mobile, sm:flex-row di layar lebih besar
        <div className={`flex flex-col sm:flex-row items-center gap-4 rounded-lg border p-4 mb-4 ${classes} overflow-hidden`} role="alert">
            <div className="flex-shrink-0">
                <Icon />
            </div>

            <div className="flex-grow text-center sm:text-left">
                <p className="font-bold">{status.message}</p>
                <p className="text-sm">Total data tamu: {totalGuests.toLocaleString()}</p>
            </div>

            <div className="flex w-full sm:w-auto flex-shrink-0 items-center justify-center gap-3 mt-3 sm:mt-0">
                <button
                    onClick={onClearData}
                    // Responsif: w-full di mobile, sm:w-auto di layar lebih besar
                    className={`w-full sm:w-auto rounded-md px-3 py-1.5 text-sm font-semibold text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors ${buttonClasses}`}
                >
                    Bersihkan Data
                </button>
            </div>
        </div>
    );
}

export default GuestDataStatusAlert;