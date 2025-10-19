"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { collection, getDocs, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../../../utils/firebase'; // Pastikan path ini benar

// Import components & Icons
import { DeleteIcon, FilterIcon, PrintIcon, SearchIcon } from '../../../../components/Icons';
import Pagination from '../../../../components/Pagination';
import GuestTable from '../../../../components/GuestTable';
import FilterPanel from '../../../../components/FilterPanel';
import LoadingScreen from '@/app/LoadingPage'; // Pastikan path ini benar
import { DeleteGuestModal } from './components/DeleteGuestModal';
import { EditGuestModal } from './components/EditGuestModal';
import { useSelector } from 'react-redux';
import GuestDataStatusAlert from '../../../../components/GuestDataStatusAlert';
import ExportGuestbookModal from '../../../../components/ExportGuestbookModal';

// --- MAIN COMPONENT ---
export default function GuestBookPage() {
    // --- STATE MANAGEMENT ---
    const [allGuests, setAllGuests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
   const [currentDate, setCurrentDate] = useState(''); 
    const [selectedGuests, setSelectedGuests] = useState([]);
    const { user } = useSelector((state) => state.auth);
    const [isModalCetak, setIsModalCetak] = useState(false);

    // --- Filter and Search State ---
    const [filterSearch, setFilterSearch] = useState("");
    const [isFilterVisible, setIsFilterVisible] = useState(false);
    const [filterStartDate, setFilterStartDate] = useState("");
    const [filterEndDate, setFilterEndDate] = useState("");
    const [filterMonth, setFilterMonth] = useState("");
    const [filterYear, setFilterYear] = useState("");
    const [activeFilters, setActiveFilters] = useState(null);
    const [filterMessage, setFilterMessage] = useState("");
    const [status, setStatus] = useState(null);

    // --- Pagination State ---
    const [currentPage, setCurrentPage] = useState(1);
    const guestsPerPage = 100;

    // --- DATA FETCHING ---
    const fetchAllGuestData = async () => {
        setIsLoading(true);
        try {
            const querySnapshot = await getDocs(collection(db, "tamu"));
            const guestsData = querySnapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    // Convert Firestore Timestamp to ISO string for easier date manipulation
                    createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date(data.tanggal).toISOString()
                };
            });
            // Sort guests by date in descending order (newest first)
            const sortedGuests = guestsData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setAllGuests(sortedGuests);
        } catch (error) {
            console.error("Error fetching guest data:", error);
            // Optionally set an error state here to show in the UI
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAllGuestData();
    }, []);

    useEffect(() => {
        // Jalankan pengecekan setiap kali data berubah
        if (allGuests.length > 0) {
            setStatus(checkGuestDataStatus(allGuests.length));
        }
    }, [allGuests]);

    // --- DATA PROCESSING & FILTERING ---
    const filteredGuests = useMemo(() => {
        let filtered = allGuests.filter(guest =>
            (guest.nama_tamu?.toLowerCase() || '').includes(filterSearch.toLowerCase()) ||
            (guest.instansi?.toLowerCase() || '').includes(filterSearch.toLowerCase())
        );

        if (activeFilters) {
            filtered = filtered.filter(guest => {
                if (!guest.createdAt) return false;
                const guestDate = new Date(guest.createdAt);

                const startDate = activeFilters.startDate ? new Date(activeFilters.startDate) : null;
                if (startDate) startDate.setHours(0, 0, 0, 0);

                const endDate = activeFilters.endDate ? new Date(activeFilters.endDate) : null;
                if (endDate) endDate.setHours(23, 59, 59, 999);

                const passesDateRange = !startDate || !endDate || (guestDate >= startDate && guestDate <= endDate);
                const passesMonth = !activeFilters.month || (guestDate.getMonth() + 1) == activeFilters.month;
                const passesYear = !activeFilters.year || guestDate.getFullYear() == activeFilters.year;

                return passesDateRange && passesMonth && passesYear;
            });
        }
        return filtered;
    }, [allGuests, filterSearch, activeFilters]);


    // --- UTILS & HANDLERS ---
    useEffect(() => {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        setCurrentDate(new Date().toLocaleDateString('id-ID', options));
    }, []);

    const formatDate = (dateString) => {
        if (!dateString) return 'Tanggal tidak valid';
        const date = new Date(dateString);
        if (isNaN(date)) return 'Tanggal tidak valid';
        // Using `id-ID` locale to format the date
        return date.toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    // --- Filter Handlers ---
    const handleApplyFilters = () => {
        const filters = {
            startDate: filterStartDate,
            endDate: filterEndDate,
            month: filterMonth,
            year: filterYear,
        };
        if (Object.values(filters).some(val => val !== "")) {
            setActiveFilters(filters);
            setCurrentPage(1); // Reset to first page after applying filters
        }
        setIsFilterVisible(false);
    };

    const handleResetFilters = () => {
        setActiveFilters(null);
        setFilterSearch("");
        setFilterStartDate("");
        setFilterEndDate("");
        setFilterMonth("");
        setFilterYear("");
        setFilterMessage("");
        setCurrentPage(1);
    };

    useEffect(() => {
        if (!activeFilters) {
            setFilterMessage("");
            return;
        }
        let messageParts = [];
        if (activeFilters.startDate && activeFilters.endDate) messageParts.push(`Tanggal: ${formatDate(activeFilters.startDate)} - ${formatDate(activeFilters.endDate)}`);
        if (activeFilters.month) messageParts.push(`Bulan: ${new Date(0, activeFilters.month - 1).toLocaleString('id-ID', { month: 'long' })}`);
        if (activeFilters.year) messageParts.push(`Tahun: ${activeFilters.year}`);

        if (messageParts.length > 0) {
            setFilterMessage(`Filter aktif: ${messageParts.join(', ')}`);
        } else {
            setActiveFilters(null);
            setFilterMessage("");
        }
    }, [activeFilters]);


    const handlePrint = () => window.print();

    // --- PAGINATION LOGIC ---
    const indexOfLastGuest = currentPage * guestsPerPage;
    const indexOfFirstGuest = indexOfLastGuest - guestsPerPage;
    const currentGuests = filteredGuests.slice(indexOfFirstGuest, indexOfLastGuest);
    const totalPages = Math.ceil(filteredGuests.length / guestsPerPage);

    const handleNextPage = () => { if (currentPage < totalPages) setCurrentPage(currentPage + 1); };
    const handlePrevPage = () => { if (currentPage > 1) setCurrentPage(currentPage - 1); };


    //   modal state untuk delete user
    const [isModalDeleteGuestOpen, setIsModalDeleteGuestOpen] = useState(false);
    const [guestToDelete, setGuestToDelete] = useState(null);
    const [deleteMode, setDeleteMode] = useState(null);

    const handleSelectGuest = (guestId) => {
        setSelectedGuests(prevSelected => {
            if (prevSelected.includes(guestId)) {
                return prevSelected.filter(id => id !== guestId);
            } else {
                return [...prevSelected, guestId];
            }
        });
    };

    const handleSelectAll = (event) => {
        if (event.target.checked) {
            const allGuestIds = currentGuests.map(guest => guest.id);
            setSelectedGuests(allGuestIds);
        } else {
            setSelectedGuests([]);
        }
    };

    const handleDeleteSelected = () => {
        if (selectedGuests.length === 0) return;
        setDeleteMode("bulk"); // ✅ mode hapus banyak
        setIsModalDeleteGuestOpen(true);
    };

    const handleOpenDeleteGuestModal = (guestId) => {
        setGuestToDelete(guestId);
        setDeleteMode("single");
        setIsModalDeleteGuestOpen(true);
    };

    const handleDeleteGuest = async () => {
        try {
            if (deleteMode === "single" && guestToDelete) {
                // 🔹 Hapus satu tamu
                await deleteDoc(doc(db, "tamu", guestToDelete));
                setAllGuests(prev => prev.filter(guest => guest.id !== guestToDelete));
            } else if (deleteMode === "bulk" && selectedGuests.length > 0) {
                // 🔹 Hapus banyak tamu
                const deletePromises = selectedGuests.map(id => deleteDoc(doc(db, "tamu", id)));
                await Promise.all(deletePromises);
                setAllGuests(prev => prev.filter(guest => !selectedGuests.includes(guest.id)));
                setSelectedGuests([]);
            }

            // Reset modal state
            setGuestToDelete(null);
            setDeleteMode(null);
            setIsModalDeleteGuestOpen(false);
        } catch (error) {
            console.error("Error deleting guest(s):", error);
            alert("Gagal menghapus tamu: Hanya Admin atau Owner yang dapat menghapus data, error: " + error.message);
        }
    };

    // modal state untuk edit data guest
    const [isModalEditGuestOpen, setIsModalEditGuestOpen] = useState(false);
    const [editGuestData, setEditGuestData] = useState(null);

    const handleOpenEditGuestModal = (guest) => {
        setEditGuestData(guest);
        setIsModalEditGuestOpen(true);
    };

    const handleUpdatedGuest = async (updatedGuest) => {
        if (!updatedGuest || !updatedGuest.id) {
            console.error("Data tamu tidak valid untuk diupdate.");
            alert("Gagal memperbarui: Data tamu tidak lengkap.");
            return;
        }

        try {
            const guestRef = doc(db, "tamu", updatedGuest.id);

            const dataToUpdate = {
                nama_tamu: updatedGuest.nama_tamu,
                no_hp: updatedGuest.no_hp,
                instansi: updatedGuest.instansi,
                keperluan: updatedGuest.keperluan,
                tanggal: updatedGuest.tanggal, // tanggal yang diedit
                jam: updatedGuest.jam,         // jam yang diedit
                updatedAt: new Date(),         // timestamp kapan diupdate
                updatedBy: user.uid,           // ID user yang mengupdate
            };

            // Kirim update ke Firestore
            await updateDoc(guestRef, dataToUpdate);

            // Buat objek baru untuk update state lokal agar UI sinkron
            const finalUpdatedGuest = {
                ...updatedGuest, // Ambil data lama (seperti id, createdAt, diinput_oleh)
                ...dataToUpdate, // Timpa dengan data yang baru diupdate
            };

            setAllGuests(prevGuests =>
                prevGuests.map(g => (g.id === finalUpdatedGuest.id ? finalUpdatedGuest : g))
            );


            setIsModalEditGuestOpen(false);

        } catch (error) {
            console.error("Error updating guest:", error);
            alert("Gagal memperbarui data tamu: " + error.message);
        }
    };

    const handleClearData = async() => {}
    const handleHideWarning = async() => {}




    if (isLoading) {
        return <LoadingScreen />;
    }

    // --- RENDER ---
    return (
        <div className="min-h-screen flex">
            {/* bagian Modal */}
            <DeleteGuestModal
                isOpen={isModalDeleteGuestOpen}
                onClose={() => setIsModalDeleteGuestOpen(false)}
                onConfirm={handleDeleteGuest}
                mode={deleteMode}
                selectedCount={selectedGuests.length}
            />
            <EditGuestModal
                isOpen={isModalEditGuestOpen}
                onClose={() => setIsModalEditGuestOpen(false)}
                onSave={handleUpdatedGuest}
                guestData={editGuestData}
            />
            <div className="bg-slate-50 shadow-md overflow-hidden flex-1 rounded-xl">
                <div className="p-6 sm:p-8">
                    {/* --- HEADER --- */}
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-8">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Buku Tamu Digital</h1>
                            <p className="text-gray-500 mt-1">Kementerian Agama Kota Medan</p>
                        </div>
                        <div className="text-sm sm:text-base text-black bg-gray-300 px-4 py-2 rounded-lg text-center mt-4 sm:mt-0">
                            {currentDate}
                        </div>
                    </div>

                    {/* --- SEARCH & FILTER CONTROLS --- */}
                    <div className="mb-4 flex flex-col sm:flex-row items-center gap-4">
                        <div className="relative w-full sm:flex-1 sm:w-auto">
                            <input
                                type="text"
                                placeholder="Cari nama atau instansi..."
                                value={filterSearch}
                                onChange={(e) => {
                                    setFilterSearch(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full sm:max-w-[400px] pl-10 pr-4 py-2 border border-gray-600 rounded-lg text-slate-900 focus:border-gray-900 placeholder:text-slate-500 bg-white"
                            />
                            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-900" />
                        </div>
                        <div className="w-full sm:w-auto">
                            {!isFilterVisible && (
                                <button onClick={() => setIsFilterVisible(true)} className="flex items-center justify-center w-full bg-indigo-700 text-white border border-indigo-500 font-semibold py-2 px-4 rounded-lg hover:bg-indigo-600 transition duration-300">
                                    <FilterIcon className="h-5 w-5 mr-2" />
                                    Tambah Filter Data
                                </button>
                            )}
                        </div>
                    </div>

                    <div className='w-full my-10'>
                        {status && (
                            <GuestDataStatusAlert
                                status={status}
                                totalGuests={allGuests.length}
                                onClearData={handleClearData}
                                onHideWarning={handleHideWarning}
                            />
                        )}
                    </div>

                    {/* --- ACTIVE FILTER DISPLAY --- */}
                    {activeFilters && (
                        <div className="mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-blue-100 border-l-4 border-blue-500 text-blue-800 p-4 rounded-lg shadow-sm">
                            <div className="flex items-center">
                                <FilterIcon className="h-5 w-5 mr-3 flex-shrink-0" />
                                <p className="text-sm">
                                    <span className="font-bold">Filter Aktif:</span> {filterMessage}
                                </p>
                            </div>
                            <div className="flex items-center gap-3 flex-shrink-0 self-end sm:self-center">
                                <button onClick={() => setIsFilterVisible(true)} className="text-sm font-semibold text-blue-700 hover:text-blue-900 transition-colors">
                                    Ubah
                                </button>
                                <button onClick={handleResetFilters} className="text-sm font-semibold bg-blue-200 text-blue-800 px-3 py-1 rounded-md hover:bg-blue-300 transition-colors">
                                    Hapus Filter
                                </button>
                            </div>
                        </div>
                    )}

                    {/* --- FILTER PANEL --- */}
                    <FilterPanel
                        isVisible={isFilterVisible}
                        onClose={() => setIsFilterVisible(false)}
                        onApply={handleApplyFilters}
                        startDate={filterStartDate}
                        onStartDateChange={setFilterStartDate}
                        endDate={filterEndDate}
                        onEndDateChange={setFilterEndDate}
                        month={filterMonth}
                        onMonthChange={setFilterMonth}
                        year={filterYear}
                        onYearChange={setFilterYear}
                    />

                    {/* --- SELECTED GUESTS INFO & ACTIONS --- */}
                    {selectedGuests.length > 0 && (
                        <div className="bg-emerald-100 border-l-4 border-emerald-500 text-emerald-700 p-4 mb-4 rounded-md flex justify-between items-center" role="alert">
                            <div>
                                <p className="font-bold">{selectedGuests.length} tamu terpilih</p>
                                <p>Anda sekarang bisa menghapus semua data yang dipilih.</p>
                            </div>
                            <button
                                onClick={handleDeleteSelected}
                                className="flex items-center justify-center w-full sm:w-auto bg-red-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition duration-300"
                            >
                                <DeleteIcon className="h-5 w-5 mr-2" />
                                Hapus ({selectedGuests.length})
                            </button>
                        </div>
                    )}

                    {/* --- GUEST TABLE --- */}
                    <GuestTable
                        guests={currentGuests}
                        formatDate={formatDate} // Pass the correct formatDate function
                        selectedGuests={selectedGuests}
                        onSelectGuest={handleSelectGuest}
                        onSelectAll={handleSelectAll}
                        isAllSelected={currentGuests.length > 0 && selectedGuests.length === currentGuests.length}
                        startIndex={indexOfFirstGuest}
                        onOpenEditModal={handleOpenEditGuestModal}
                        onOpenDeleteModal={handleOpenDeleteGuestModal}
                    />

                    {/* --- PAGINATION & FOOTER --- */}
                    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="text-sm text-gray-600">
                                Menampilkan <span className="font-medium">{filteredGuests.length > 0 ? indexOfFirstGuest + 1 : 0}</span> - <span className="font-medium">{Math.min(indexOfLastGuest, filteredGuests.length)}</span> dari <span className="font-medium">{filteredGuests.length}</span> hasil
                            </div>
                            <button 
                                onClick={() => setIsModalCetak(true)} 
                                className="flex items-center text-sm bg-red-600 text-white font-semibold py-2 px-3 rounded-lg hover:bg-red-700 transition duration-300">
                                <PrintIcon className="h-4 w-4 mr-2" />
                                Cetak
                            </button>
                        </div>
                        <Pagination currentPage={currentPage} totalPages={totalPages} onNext={handleNextPage} onPrev={handlePrevPage} />
                    </div>
                </div>
            </div>

            <ExportGuestbookModal
                isOpen={isModalCetak} 
                guests={currentGuests}
                formatDate={formatDate}
                activeFilters={activeFilters}
                onClose={() => setIsModalCetak(false)} 
            />
        </div>
    )
}

function checkGuestDataStatus(totalGuests) {
    if (totalGuests >= 60000) {
        return {
            level: "critical",
            message: "Jumlah data sudah mencapai 60.000! Wajib bersihkan data, input tamu baru dinonaktifkan.",
            canAdd: false,
        };
    } else if (totalGuests >= 50000) {
        return {
            level: "danger",
            message: "Data sudah terlalu banyak (50.000+). Harap segera bersihkan untuk menjaga performa!",
            canAdd: true,
        };
    } else if (totalGuests >= 40000) {
        return {
            level: "warning",
            message: "Data sudah mencapai 40.000. Sebaiknya segera lakukan pembersihan data.",
            canAdd: true,
        };
    } else {
        return {
            level: "normal",
            message: "✅ Jumlah data aman.",
            canAdd: true,
        };
    }
}


