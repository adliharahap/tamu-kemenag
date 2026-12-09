'use client';

import React, { useState, useEffect, useCallback } from 'react';

// --- Komponen Ikon SVG ---
const IconX = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 6 6 18" /><path d="m6 6 12 12" />
    </svg>
);

const IconFileText = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500 mb-3">
        <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
        <path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />
    </svg>
);

const IconFileSpreadsheet = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500 mb-3">
        <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" />
        <path d="M8 11h8v4H8z" /><path d="M11 11v4" /><path d="M8 17h2" /><path d="M14 17h2" />
    </svg>
);

const IconFilePortrait = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-gray-600">
        <rect width="14" height="18" x="5" y="3" rx="2" />
    </svg>
);

const IconFileLandscape = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-gray-600">
        <rect width="18" height="14" x="3" y="5" rx="2" />
    </svg>
);

const IconCalendarDays = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none">
        <rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" x2="16" y1="2" y2="6" />
        <line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" />
        <path d="M8 14h.01" /><path d="M12 14h.01" /><path d="M16 14h.01" />
        <path d="M8 18h.01" /><path d="M12 18h.01" /><path d="M16 18h.01" />
    </svg>
);

const IconLoader = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin text-blue-600">
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
);

const IconCheckCircle = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
);


const SERVER_PDF_MAX_ROWS = 400;
const SERVER_PDF_TIMEOUT_MS = 8500;

const downloadAndPreviewPdfBlob = (blob, filename) => {
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', filename);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => window.URL.revokeObjectURL(downloadUrl), 1000);

    // Buka juga pratinjau PDF di tab baru (tidak menghalangi unduhan jika pop-up diblokir)
    const previewUrl = window.URL.createObjectURL(blob);
    window.open(previewUrl, '_blank', 'noopener,noreferrer');
    setTimeout(() => window.URL.revokeObjectURL(previewUrl), 60000);
};

// --- Komponen Utama ---
export default function ExportGuestbookModal({ isOpen, onClose, guests, onFetchAllForExport, formatDate, activeFilters }) {
    const [currentStep, setCurrentStep] = useState(1);
    const [exportFormat, setExportFormat] = useState('');
    const [pdfOrientation, setPdfOrientation] = useState('portrait');
    const [isProcessing, setIsProcessing] = useState(false);
    const [processingMessage, setProcessingMessage] = useState('Sedang menyiapkan file Anda...');
    const [exportError, setExportError] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);

    const formatDisplayDate = (dateString) => {
        if (!dateString) return '';
        const [year, month, day] = dateString.split('-');
        return `${day}/${month}/${year}`;
    };

    const resetModal = useCallback(() => {
        setTimeout(() => {
            setCurrentStep(1);
            setExportFormat('');
            setPdfOrientation('portrait');
            setIsProcessing(false);
            setProcessingMessage('Sedang menyiapkan file Anda...');
            setExportError('');
            setIsSuccess(false);
        }, 300);
    }, []);

    const handleClose = useCallback(() => {
        if (isProcessing) return;
        onClose();
        resetModal();
    }, [isProcessing, onClose, resetModal]);

    const handleFormatSelect = (format) => {
        setExportFormat(format);
        setExportError('');
        setCurrentStep(2);
    };
    
    // --- FUNGSI BARU UNTUK EKSPOR CSV ---
    const handleExportCsv = (exportGuests) => {
        // Fungsi untuk memastikan data aman untuk CSV (menangani koma di dalam data)
        const escapeCsvCell = (cell) => {
            if (cell === null || cell === undefined) {
                return '';
            }
            const cellString = String(cell);
            // Jika sel mengandung koma, kutip ganda, atau baris baru, bungkus dengan kutip ganda
            if (cellString.includes(',') || cellString.includes('"') || cellString.includes('\n')) {
                // Ganti setiap kutip ganda di dalam sel dengan dua kutip ganda
                return `"${cellString.replace(/"/g, '""')}"`;
            }
            return cellString;
        };
        
        // 1. Definisikan header kolom
        const headers = [
            'Nama Tamu', 'No HP', 'Asal/Instansi', 'Tanggal', 'Jam', 'Keperluan'
        ];

        // 2. Ubah data tamu menjadi baris CSV
        const rows = exportGuests.map(guest => [
            escapeCsvCell(guest.nama_tamu),
            escapeCsvCell(guest.no_hp),
            escapeCsvCell(guest.instansi),
            escapeCsvCell(guest.tanggal),
            escapeCsvCell(guest.jam),
            escapeCsvCell(guest.keperluan),
        ].join(','));

        // 3. Gabungkan header dan baris menjadi satu string CSV
        const csvContent = [headers.join(','), ...rows].join('\n');

        // 4. Buat Blob (file di memori)
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        
        // 5. Buat nama file dinamis
        let filenamePart = "Semua_Periode";
        if (activeFilters) {
            if (activeFilters.startDate && activeFilters.endDate) {
                filenamePart = `${activeFilters.startDate}_sampai_${activeFilters.endDate}`;
            } else if (activeFilters.month && activeFilters.year) {
                const monthName = new Date(0, activeFilters.month - 1).toLocaleDateString('id-ID', { month: 'long' });
                filenamePart = `${monthName}_${activeFilters.year}`;
            }
        }
        const filename = `Data_Tamu_${filenamePart.replace(/ /g, '_')}.csv`;

        // 6. Buat link dan trigger download
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", filename);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const generatePdfOnClient = async ({ dataTamu, tanggalFilter, alamat, orientation }) => {
        const [{ pdf }, { GenerateBukuTamuPdf }] = await Promise.all([
            import('@react-pdf/renderer'),
            import('../src/app/pdf/ExportBukuTamuPdf'),
        ]);
        const logoSrc = `${window.location.origin}/logo3.png`;
        return await pdf(
            <GenerateBukuTamuPdf
                logoSrc={logoSrc}
                dataTamu={dataTamu}
                tanggalFilter={tanggalFilter}
                alamat={alamat}
                orientation={orientation}
            />
        ).toBlob();
    };

    // --- FUNGSI UTAMA UNTUK EKSPOR ---
    const handleExport = async () => {
        setIsProcessing(true);
        setExportError('');
        setProcessingMessage('Mengambil data tamu dari database...');

        let exportGuests = guests;
        if (onFetchAllForExport) {
            try {
                exportGuests = await onFetchAllForExport();
            } catch (error) {
                console.error("Gagal mengambil seluruh data untuk ekspor:", error);
                setExportError("Gagal mengambil seluruh data tamu untuk ekspor. Silakan coba lagi.");
                setIsProcessing(false);
                return;
            }
        }

        if (!exportGuests || exportGuests.length === 0) {
            setExportError("Tidak ada data tamu pada filter yang dipilih.");
            setIsProcessing(false);
            return;
        }

        // --- Logika Percabangan PDF atau CSV ---
        if (exportFormat === 'csv') {
            setProcessingMessage(`Menyusun file CSV untuk ${exportGuests.length.toLocaleString('id-ID')} tamu...`);
            handleExportCsv(exportGuests);
            setIsProcessing(false);
            setIsSuccess(true);
            setTimeout(handleClose, 2000);
            return;
        }
        
        if (exportFormat === 'pdf') {
            const mappedGuests = exportGuests.map(guest => ({
                nama: guest.nama_tamu,
                noHp: guest.no_hp,
                asal: guest.instansi,
                keperluan: guest.keperluan,
                tanggal: formatDisplayDate(guest.tanggal),
                jam: guest.jam,
            }));

            let tanggalFilterText = "Semua Periode";
            let filenamePart = "Semua_Periode";
            if (activeFilters) {
                if (activeFilters.startDate && activeFilters.endDate) {
                    const start = new Date(activeFilters.startDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
                    const end = new Date(activeFilters.endDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
                    tanggalFilterText = `${start} - ${end}`;
                    filenamePart = `${activeFilters.startDate}_sampai_${activeFilters.endDate}`;
                } else if (activeFilters.month && activeFilters.year) {
                    const monthName = new Date(0, activeFilters.month - 1).toLocaleDateString('id-ID', { month: 'long' });
                    tanggalFilterText = `${monthName} ${activeFilters.year}`;
                    filenamePart = `${monthName}_${activeFilters.year}`;
                } else if (activeFilters.year) {
                    tanggalFilterText = `Tahun ${activeFilters.year}`;
                    filenamePart = `Tahun_${activeFilters.year}`;
                } else if (activeFilters.month) {
                    const monthName = new Date(0, activeFilters.month - 1).toLocaleDateString('id-ID', { month: 'long' });
                    tanggalFilterText = `Bulan ${monthName}`;
                    filenamePart = `Bulan_${monthName}`;
                }
            }

            const alamat = "Jl. Sei Batu Gingging Ps. X No.12, Merdeka, Kec. Medan Baru, Kota Medan, Sumatera Utara 20153";
            const pdfFilename = `Laporan_Buku_Tamu_${filenamePart.replace(/ /g, '_')}.pdf`;

            let pdfBlob = null;

            // Proteksi proaktif: jika data > batas aman serverless Vercel, langsung proses di client
            if (mappedGuests.length > SERVER_PDF_MAX_ROWS) {
                setProcessingMessage(
                    `Data berjumlah ${mappedGuests.length.toLocaleString('id-ID')} tamu. Membuat PDF langsung di perangkat Anda agar tidak timeout...`
                );
                try {
                    pdfBlob = await generatePdfOnClient({
                        dataTamu: mappedGuests,
                        tanggalFilter: tanggalFilterText,
                        alamat,
                        orientation: pdfOrientation,
                    });
                } catch (clientError) {
                    console.error("Gagal membuat PDF di client:", clientError);
                    setExportError(`Gagal membuat PDF di perangkat Anda: ${clientError.message}`);
                    setIsProcessing(false);
                    return;
                }
            } else {
                // Coba server terlebih dahulu dengan batas waktu sebelum timeout Vercel
                setProcessingMessage(`Membuat PDF untuk ${mappedGuests.length.toLocaleString('id-ID')} tamu...`);
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), SERVER_PDF_TIMEOUT_MS);

                try {
                    const response = await fetch('/api/generate-pdf', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        signal: controller.signal,
                        body: JSON.stringify({
                            dataTamu: mappedGuests,
                            tanggalFilter: tanggalFilterText,
                            pdfOrientation: pdfOrientation,
                            alamat,
                            activeFilters: activeFilters,
                        }),
                    });

                    clearTimeout(timeoutId);

                    if (!response.ok) {
                        const errorData = await response.json().catch(() => ({}));
                        throw new Error(errorData.message || `Server merespons status ${response.status}`);
                    }

                    pdfBlob = await response.blob();
                } catch (serverError) {
                    clearTimeout(timeoutId);
                    console.warn("Server PDF gagal atau mendekati timeout, beralih ke pemrosesan client:", serverError);
                    setProcessingMessage("Server sibuk atau timeout. Mengalihkan pembuatan PDF ke perangkat Anda...");

                    try {
                        pdfBlob = await generatePdfOnClient({
                            dataTamu: mappedGuests,
                            tanggalFilter: tanggalFilterText,
                            alamat,
                            orientation: pdfOrientation,
                        });
                    } catch (clientError) {
                        console.error("Fallback PDF client gagal:", clientError);
                        setExportError(`Gagal membuat PDF: ${clientError.message}`);
                        setIsProcessing(false);
                        return;
                    }
                }
            }

            downloadAndPreviewPdfBlob(pdfBlob, pdfFilename);
            setIsProcessing(false);
            setIsSuccess(true);
            setTimeout(handleClose, 2000);
        }
    };

    useEffect(() => {
        const handleEsc = (event) => {
            if (event.key === 'Escape') handleClose();
        };
        if (isOpen) {
            window.addEventListener('keydown', handleEsc);
        }
        return () => window.removeEventListener('keydown', handleEsc);
    }, [isOpen, handleClose]);

    if (!isOpen) return null;

    const modalTitle = () => {
        if (isProcessing) return "Memproses...";
        if (isSuccess) return "Ekspor Berhasil";
        if (currentStep === 1) return "Ekspor Data Tamu (Langkah 1 dari 2)";
        return "Filter dan Ekspor (Langkah 2 dari 2)";
    }


    return (
        <>
            {/* Overlay */}
            <div
                className={`fixed inset-0 z-40 bg-[rgba(0,0,0,0.9)] backdrop-blur-sm transition-opacity duration-300 ease-in-out  ${isOpen ? 'bg-opacity-60' : 'bg-opacity-0 pointer-events-none'}`}
                onClick={handleClose}
            ></div>

            {/* Modal */}
            <div
                className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            >
                <div
                    className={`bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-auto transform transition-all duration-300 ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="flex justify-between items-center p-5 border-b border-gray-200">
                        <h3 className="text-xl font-bold text-gray-800">{modalTitle()}</h3>
                        <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                            <IconX />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6 min-h-[420px] flex flex-col justify-center overflow-hidden">
                        <div className="relative">
                            {/* Step 1: Pilih Format */}
                            <div className={`transition-all duration-300 ease-in-out ${currentStep === 1 && !isProcessing && !isSuccess ? 'opacity-100 transform translate-x-0' : 'opacity-0 absolute -translate-x-full'}`}>
                                <p className="text-gray-600 text-center mb-6">Pilih format file untuk mengekspor data buku tamu Anda.</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <button onClick={() => handleFormatSelect('pdf')} className="step-choice group">
                                        <IconFileText />
                                        <span className="font-semibold text-gray-700 group-hover:text-red-600">Ekspor ke PDF</span>
                                    </button>
                                    <button onClick={() => handleFormatSelect('csv')} className="step-choice group">
                                        <IconFileSpreadsheet />
                                        <span className="font-semibold text-gray-700 group-hover:text-green-600">Ekspor ke CSV</span>
                                    </button>
                                </div>
                            </div>

                            {/* Step 2: Pilih Filter */}
                            <div className={`transition-all duration-300 ease-in-out ${currentStep === 2 && !isProcessing && !isSuccess ? 'opacity-100 transform translate-x-0' : 'opacity-0 absolute translate-x-full'}`}>
                                <div className="space-y-4">
                                    <p className="text-gray-600 text-center mb-4">data yang ingin Anda ekspor.</p>
                                    <div className={`transition-all pb-1.5 duration-300 overflow-hidden opacity-100 pt-4`}>
                                        {activeFilters ? (
                                            <div className="p-4 bg-blue-50 border-l-4 border-blue-400">
                                                <p className="text-sm text-blue-800">
                                                    {/* Prioritaskan Rentang Tanggal */}
                                                    {activeFilters.startDate && activeFilters.endDate ? (
                                                        <>
                                                            Data akan dicetak berdasarkan rentang waktu dari{' '}
                                                            <strong>
                                                                {new Date(activeFilters.startDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                            </strong>
                                                            {' hingga '}
                                                            <strong>
                                                                {new Date(activeFilters.endDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                            </strong>.
                                                        </>
                                                    ) : /* Jika rentang tanggal tidak ada, cek bulan dan tahun */
                                                        activeFilters.month && activeFilters.year ? (
                                                            <>
                                                                Data akan dicetak berdasarkan periode bulan{' '}
                                                                <strong>{activeFilters.month} {activeFilters.year}</strong>.
                                                            </>
                                                        ) : /* Jika hanya salah satu */
                                                            activeFilters.month ? (
                                                                <>
                                                                    Data akan dicetak berdasarkan bulan <strong>{activeFilters.month}</strong>.
                                                                </>
                                                            ) : activeFilters.year ? (
                                                                <>
                                                                    Data akan dicetak berdasarkan tahun <strong>{activeFilters.year}</strong>.
                                                                </>
                                                            ) : null}
                                                </p>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="mt-3 rounded-md bg-yellow-50 border-l-4 border-yellow-400 p-4">
                                                    <div className="flex">
                                                        <svg
                                                            className="h-5 w-5 text-yellow-400 flex-shrink-0"
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            fill="none"
                                                            viewBox="0 0 24" 
                                                            strokeWidth="2"
                                                            stroke="currentColor"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a1 1 0 00.86 1.5h18.64a1 1 0 00.86-1.5L13.71 3.86a1 1 0 00-1.72 0z"
                                                            />
                                                        </svg>
                                                        <div className="ml-3 text-sm text-yellow-800">
                                                            <p className="font-semibold">Peringatan:</p>
                                                            <p>
                                                                Anda sedang melakukan <b>export semua data tamu</b>. Jika data tamu
                                                                sangat banyak (ribuan entri), proses ini dapat membuat website
                                                                bekerja lebih keras dan memperlambat browser Anda.
                                                            </p>
                                                            <p className="mt-1">
                                                                <b>Disarankan</b> untuk melakukan export data berdasarkan filter
                                                                tertentu melalui tombol <b>Filter</b> yang berada dekat kolom
                                                                pencarian Buku Tamu.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </div>


                                    {/* Opsi Orientasi PDF (Hanya untuk PDF) */}
                                    <div className={`transition-all pb-40 duration-300 overflow-hidden ${exportFormat === 'pdf' ? 'max-h-40 opacity-100 pt-4' : 'max-h-0 opacity-0'}`}>
                                        <p className="text-gray-600 text-sm text-center mb-3">Pilih Orientasi Kertas</p>
                                        <div className="space-y-3">
                                            <label className={`selection-option ${pdfOrientation === 'portrait' ? 'is-selected' : ''}`}>
                                                <input type="radio" name="orientation" value="portrait" checked={pdfOrientation === 'portrait'} onChange={(e) => setPdfOrientation(e.target.value)} className="sr-only" />
                                                <IconFilePortrait />
                                                <span className="ml-3 font-medium text-gray-700">Potrait</span>
                                            </label>
                                            <label className={`selection-option ${pdfOrientation === 'landscape' ? 'is-selected' : ''}`}>
                                                <input type="radio" name="orientation" value="landscape" checked={pdfOrientation === 'landscape'} onChange={(e) => setPdfOrientation(e.target.value)} className="sr-only" />
                                                <IconFileLandscape />
                                                <span className="ml-3 font-medium text-gray-700">landscape</span>
                                            </label>
                                        </div>
                                    </div>

                                </div>
                                {/* Tombol Aksi Step 2 */}
                                {exportError && (
                                    <div role="alert" className="mt-4 p-3 rounded-lg bg-red-50 border border-red-300 text-xs text-red-900">
                                        {exportError}
                                    </div>
                                )}
                                <div className="mt-6">
                                    <button onClick={handleExport} className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                                        Konfirmasi & Ekspor ke .{exportFormat.toUpperCase()}
                                    </button>
                                </div>
                            </div>

                            {/* State: Processing */}
                            <div className={`absolute inset-0 flex flex-col items-center justify-center text-center px-4 transition-opacity duration-300 ${isProcessing ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                                <IconLoader />
                                <p className="mt-4 text-gray-700 font-semibold">{processingMessage}</p>
                            </div>

                            {/* State: Success */}
                            <div className={`absolute inset-0 flex flex-col items-center justify-center text-center px-4 transition-opacity duration-300 ${isSuccess ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                                <IconCheckCircle />
                                <p className="mt-4 text-gray-700 font-semibold text-lg">File Anda berhasil dibuat!</p>
                                <p className="text-gray-500 text-sm mt-1">
                                    {exportFormat === 'pdf'
                                        ? 'File telah diunduh dan pratinjau dibuka di tab baru (jika pop-up diizinkan).'
                                        : 'File telah diunduh langsung ke perangkat Anda.'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Style tambahan untuk elemen dinamis */}
            <style jsx>{`
                .step-choice {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 1.5rem;
                    border: 2px solid #e5e7eb; /* gray-200 */
                    border-radius: 0.5rem;
                    transition: all 0.3s ease;
                }
                .step-choice:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
                    border-color: #9ca3af; /* gray-400 */
                }
                .selection-option {
                    display: flex;
                    align-items: center;
                    padding: 0.75rem 1rem;
                    border: 2px solid #e5e7eb; /* gray-200 */
                    border-radius: 0.5rem;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }
                .selection-option.is-selected {
                    border-color: #2563eb; /* blue-600 */
                    background-color: #dbeafe; /* blue-100 */
                    font-weight: 500;
                }
                .selection-option:not(.is-selected):hover {
                     border-color: #9ca3af; /* gray-400 */
                     background-color: #f9fafb; /* gray-50 */
                }
                .date-input {
                    width: 100%;
                    padding: 0.5rem 0.75rem 0.5rem 2.5rem; /* padding kiri untuk ikon */
                    border: 1px solid #d1d5db; /* gray-300 */
                    border-radius: 0.375rem;
                }
                .date-input:focus {
                    outline: none;
                    border-color: #3b82f6; /* blue-500 */
                    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3);
                }
            `}</style>
        </>
    );
}

