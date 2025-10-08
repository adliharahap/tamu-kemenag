"use client";

import React, { useState, useEffect } from 'react';

// --- Icon Components (Self-contained SVGs) ---
const SearchIcon = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
);

const EditIcon = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
    </svg>
);

const DeleteIcon = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
);

const ChevronLeftIcon = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="15 18 9 12 15 6"></polyline>
    </svg>
);

const ChevronRightIcon = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 18 15 12 9 6"></polyline>
    </svg>
);

const FilterIcon = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
    </svg>
);

const PrintIcon = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect>
    </svg>
);


// --- Mock Data ---
const mockGuests = [
    { id: 1, indeks_harian: 1, tanggal: "2025-10-27", jam: "09:15:00", nama_tamu: "Budi Santoso", no_hp: "081234567890", instansi: "Universitas Negeri Medan", keperluan: "Mengurus surat rekomendasi untuk penelitian.", diinput_oleh: "Wd8x...zY2" },
    { id: 2, indeks_harian: 2, tanggal: "2025-10-27", jam: "09:45:00", nama_tamu: "Citra Lestari", no_hp: "081234567891", instansi: "PT. Maju Jaya", keperluan: "Konsultasi perizinan bangunan.", diinput_oleh: "aB1c...dE3" },
    { id: 3, indeks_harian: 3, tanggal: "2025-10-27", jam: "10:30:00", nama_tamu: "Doni Firmansyah", no_hp: "081234567892", instansi: "Pribadi", keperluan: "Legalitas wakaf.", diinput_oleh: "Wd8x...zY2" },
    { id: 4, indeks_harian: 1, tanggal: "2025-10-26", jam: "14:00:00", nama_tamu: "Eka Putri", no_hp: "081234567893", instansi: "MAN 2 Medan", keperluan: "Penyerahan proposal kegiatan.", diinput_oleh: "aB1c...dE3" },
    { id: 5, indeks_harian: 2, tanggal: "2025-10-26", jam: "15:10:00", nama_tamu: "Fajar Nugraha", no_hp: "081234567894", instansi: "KUA Medan Timur", keperluan: "Koordinasi data pernikahan.", diinput_oleh: "Wd8x...zY2" },
];

// --- Helper Functions ---
const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    // Adjust for timezone offset to prevent date shifting
    const userTimezoneOffset = date.getTimezoneOffset() * 60000;
    const adjustedDate = new Date(date.getTime() + userTimezoneOffset);

    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return adjustedDate.toLocaleDateString('id-ID', options);
};

// --- Main Component ---
export default function GuestBookPage() {
    const [guests] = useState(mockGuests);
    const [currentDate, setCurrentDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const guestsPerPage = 5;
    
    const [isFilterVisible, setIsFilterVisible] = useState(false);
    const [appliedFilters, setAppliedFilters] = useState(null);
    
    // State for filter inputs
    const [filterSearch, setFilterSearch] = useState("");
    const [filterStartDate, setFilterStartDate] = useState("");
    const [filterEndDate, setFilterEndDate] = useState("");
    const [filterMonth, setFilterMonth] = useState("");
    const [filterYear, setFilterYear] = useState("");

    useEffect(() => {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        setCurrentDate(new Date().toLocaleDateString('id-ID', options));
    }, []);

    const handleApplyFilter = () => {
        let filters = {};
        if (filterSearch) filters.search = filterSearch;
        if (filterStartDate && filterEndDate) {
            filters.type = 'range';
            filters.start = filterStartDate;
            filters.end = filterEndDate;
        } else if (filterMonth) {
            filters.type = 'month';
            filters.month = new Date(0, filterMonth - 1).toLocaleString('id-ID', { month: 'long' });
            if (filterYear) filters.year = filterYear;
        } else if (filterYear) {
            filters.type = 'year';
            filters.year = filterYear;
        }

        if (Object.keys(filters).length > 0) {
            setAppliedFilters(filters);
        } else {
            setAppliedFilters(null);
        }
        setIsFilterVisible(false);
    };
    
    const handleResetFilter = () => {
        setAppliedFilters(null);
        setFilterSearch("");
        setFilterStartDate("");
        setFilterEndDate("");
        setFilterMonth("");
        setFilterYear("");
    };
    
    const handlePrint = () => {
        window.print();
    };

    const renderFilterSummary = () => {
        if (!appliedFilters) return null;

        let summaryText = "Filter berdasarkan: ";
        const filterParts = [];
        
        if(appliedFilters.search) {
            filterParts.push(`Pencarian "${appliedFilters.search}"`);
        }
        if (appliedFilters.type === 'range') {
            filterParts.push(`Rentang Tanggal ${formatDate(appliedFilters.start)} - ${formatDate(appliedFilters.end)}`);
        } else if (appliedFilters.type === 'month') {
            let monthText = `Bulan ${appliedFilters.month}`;
            if(appliedFilters.year) monthText += ` ${appliedFilters.year}`;
            filterParts.push(monthText);
        } else if (appliedFilters.type === 'year') {
            filterParts.push(`Tahun ${appliedFilters.year}`);
        }
        
        summaryText += filterParts.join(', ');

        return (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg p-3 flex flex-col sm:flex-row justify-between sm:items-center">
                <span className="text-sm mb-2 sm:mb-0">{summaryText}</span>
                <div className="flex-shrink-0">
                    <button onClick={() => setIsFilterVisible(true)} className="font-semibold text-sm mr-4 hover:underline">Ubah Filter</button>
                    <button onClick={handleResetFilter} className="font-semibold text-sm text-red-600 hover:underline">Hapus Filter</button>
                </div>
            </div>
        );
    };

    // Pagination logic
    const indexOfLastGuest = currentPage * guestsPerPage;
    const indexOfFirstGuest = indexOfLastGuest - guestsPerPage;
    const currentGuests = guests.slice(indexOfFirstGuest, indexOfLastGuest);
    const totalPages = Math.ceil(guests.length / guestsPerPage);

    const handleNextPage = () => { if (currentPage < totalPages) setCurrentPage(currentPage + 1); };
    const handlePrevPage = () => { if (currentPage > 1) setCurrentPage(currentPage - 1); };

    return (
        <div className="min-h-screen font-sans">
            <div className="max-w-7xl bg-white rounded-xl shadow-md overflow-hidden">
                <div className="p-6 sm:p-8">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-8">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Buku Tamu Digital</h1>
                            <p className="text-gray-500 mt-1">Kementerian Agama Kota Medan</p>
                        </div>
                        <div className="text-sm sm:text-base text-gray-600 bg-gray-100 px-4 py-2 rounded-lg text-center mt-4 sm:mt-0">
                            {currentDate}
                        </div>
                    </div>

                    {/* --- Filters Section --- */}
                    <div className="mb-8">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-2">
                             {/* Search Input - Always Visible */}
                            <div className="relative w-full sm:max-w-xs">
                                <input 
                                    type="text" 
                                    id="search" 
                                    placeholder="Cari nama atau instansi..." 
                                    value={filterSearch} 
                                    onChange={(e) => setFilterSearch(e.target.value)} 
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                                />
                                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            </div>

                            {/* Filter Button / Summary */}
                            <div className="w-full sm:w-auto">
                                {!isFilterVisible && !appliedFilters && (
                                    <button 
                                        onClick={() => setIsFilterVisible(true)}
                                        className="flex items-center justify-center w-full bg-white text-emerald-600 border border-emerald-600 font-semibold py-2 px-4 rounded-lg hover:bg-emerald-50 transition duration-300"
                                    >
                                        <FilterIcon className="h-5 w-5 mr-2" />
                                        Tambah Filter Data
                                    </button>
                                )}
                                {!isFilterVisible && appliedFilters && renderFilterSummary()}
                            </div>
                        </div>
                        
                        {/* Collapsible Filter Inputs */}
                        <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isFilterVisible ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                            <div className="border border-gray-200 rounded-lg p-4 mt-2">
                                <div className="flex flex-col gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Rentang Tanggal</label>
                                        <div className="flex items-center gap-2">
                                            <input type="date" aria-label="Tanggal Mulai" value={filterStartDate} onChange={(e) => setFilterStartDate(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-gray-500 text-sm"/>
                                            <span className="text-gray-500">-</span>
                                            <input type="date" aria-label="Tanggal Akhir" value={filterEndDate} onChange={(e) => setFilterEndDate(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-gray-500 text-sm"/>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Spesifik Bulan & Tahun</label>
                                        <div className="flex items-center gap-2">
                                            <select aria-label="Pilih Bulan" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 bg-white text-gray-500 text-sm">
                                                <option value="">Bulan</option>
                                                {[...Array(12)].map((_, i) => <option key={i} value={i+1}>{new Date(0, i).toLocaleString('id-ID', { month: 'long' })}</option>)}
                                            </select>
                                            <select aria-label="Pilih Tahun" value={filterYear} onChange={(e) => setFilterYear(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 bg-white text-gray-500 text-sm">
                                                <option value="">Tahun</option>
                                                {[...Array(5)].map((_, i) => <option key={i} value={new Date().getFullYear() - i}>{new Date().getFullYear() - i}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-3 mt-2">
                                        <button onClick={() => setIsFilterVisible(false)} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300 transition duration-300">
                                            Batal
                                        </button>
                                        <button onClick={handleApplyFilter} className="bg-emerald-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-emerald-700 transition duration-300">
                                            Terapkan Filter
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Guests Table */}
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                           <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No.</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama & Instansi Asal</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Keperluan</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waktu Kunjungan</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {currentGuests.map((guest) => (
                                    <tr key={guest.id} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 text-sm text-center font-semibold text-gray-700">{guest.indeks_harian}</td>
                                        <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-medium text-gray-900">{guest.nama_tamu}</div><div className="text-sm text-gray-500">{guest.instansi}</div></td>
                                        <td className="px-6 py-4"><div className="text-sm text-gray-900 max-w-xs whitespace-normal">{guest.keperluan}</div></td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(guest.tanggal)} - {guest.jam}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            <div className="flex items-center justify-center space-x-3">
                                                <button className="text-gray-400 hover:text-blue-600 transition" aria-label="Edit guest"><EditIcon className="h-5 w-5" /></button>
                                                <button className="text-gray-400 hover:text-red-600 transition" aria-label="Delete guest"><DeleteIcon className="h-5 w-5" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {/* Footer with Print and Pagination */}
                    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="text-sm text-gray-600">
                                Menampilkan <span className="font-medium">{indexOfFirstGuest + 1}</span> - <span className="font-medium">{Math.min(indexOfLastGuest, guests.length)}</span> dari <span className="font-medium">{guests.length}</span> hasil
                            </div>
                             <button 
                                onClick={handlePrint} 
                                className="flex items-center text-sm bg-gray-100 text-gray-700 font-semibold py-2 px-3 rounded-lg hover:bg-gray-200 transition duration-300"
                            >
                                <PrintIcon className="h-4 w-4 mr-2" />
                                Cetak
                            </button>
                        </div>
                        <div className="flex items-center space-x-2">
                            <button onClick={handlePrevPage} disabled={currentPage === 1} className="p-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"><ChevronLeftIcon className="h-5 w-5" /></button>
                            <span className="text-sm text-gray-700">Halaman {currentPage} dari {totalPages}</span>
                            <button onClick={handleNextPage} disabled={currentPage === totalPages} className="p-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"><ChevronRightIcon className="h-5 w-5" /></button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

