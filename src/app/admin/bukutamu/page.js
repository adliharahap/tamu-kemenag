"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
    collection,
    getDocs,
    getCountFromServer,
    doc,
    addDoc,
    deleteDoc,
    updateDoc,
    writeBatch,
    query,
    orderBy,
    limit,
    startAfter,
    where,
    Timestamp,
} from 'firebase/firestore';
import { db } from '../../../../utils/firebase'; // Pastikan path ini benar
import {
    syncGuestToSheet,
    syncGuestsBatchToSheet,
    deleteGuestsFromSheet,
    fetchPendingFromSheet,
    markSheetRowsSynced,
} from '../../../../utils/sheetSync';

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

const GOOGLE_SHEETS_URL = 'https://docs.google.com/spreadsheets/d/1NqJUWIiun8X2NOab_rq0LqVce5ocrcjdDQE_V3Cloxk/edit?usp=sharing';

// Helper untuk memetakan dokumen Firestore ke format tamu yang konsisten
function mapGuestDoc(docSnap) {
    const data = docSnap.data();
    return {
        id: docSnap.id,
        ...data,
        createdAt: data.createdAt?.toDate
            ? data.createdAt.toDate().toISOString()
            : new Date(data.tanggal).toISOString(),
    };
}

// Helper untuk membangun constraint tanggal Firestore dari activeFilters
function buildDateConstraints(filters) {
    if (!filters) return [];

    if (filters.startDate && filters.endDate) {
        const start = new Date(filters.startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(filters.endDate);
        end.setHours(23, 59, 59, 999);
        return [
            where("createdAt", ">=", Timestamp.fromDate(start)),
            where("createdAt", "<=", Timestamp.fromDate(end)),
        ];
    }

    if (filters.month && filters.year) {
        const m = Number(filters.month) - 1;
        const y = Number(filters.year);
        const start = new Date(y, m, 1, 0, 0, 0, 0);
        const end = new Date(y, m + 1, 0, 23, 59, 59, 999);
        return [
            where("createdAt", ">=", Timestamp.fromDate(start)),
            where("createdAt", "<=", Timestamp.fromDate(end)),
        ];
    }

    if (filters.year) {
        const y = Number(filters.year);
        const start = new Date(y, 0, 1, 0, 0, 0, 0);
        const end = new Date(y, 11, 31, 23, 59, 59, 999);
        return [
            where("createdAt", ">=", Timestamp.fromDate(start)),
            where("createdAt", "<=", Timestamp.fromDate(end)),
        ];
    }

    return [];
}

// --- MAIN COMPONENT ---
export default function GuestBookPage() {
    // --- STATE MANAGEMENT ---
    const [pageGuests, setPageGuests] = useState([]);
    const [searchBaseGuests, setSearchBaseGuests] = useState(null);
    const [totalMatchedCount, setTotalMatchedCount] = useState(0);
    const [totalAllGuestsCount, setTotalAllGuestsCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isPageLoading, setIsPageLoading] = useState(false);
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

    // --- Pagination State & Lazy Cache ---
    const [currentPage, setCurrentPage] = useState(1);
    const guestsPerPage = 100;
    const pageCacheRef = useRef({});
    const pageLastDocRef = useRef({});
    const hasLoadedOnceRef = useRef(false);

    const needsClientSideFilter = Boolean(
        filterSearch.trim() ||
        (activeFilters?.month && !activeFilters?.year && !(activeFilters?.startDate && activeFilters?.endDate))
    );

    const resetLazyCache = useCallback(() => {
        pageCacheRef.current = {};
        pageLastDocRef.current = {};
        setSearchBaseGuests(null);
    }, []);

    // Ambil total keseluruhan tamu untuk status alert (hanya 1x atau setelah delete)
    const refreshTotalAllCount = useCallback(async () => {
        try {
            const snapshot = await getCountFromServer(collection(db, "tamu"));
            const count = snapshot.data().count;
            setTotalAllGuestsCount(count);
            if (count > 0) {
                setStatus(checkGuestDataStatus(count));
            }
        } catch (error) {
            console.error("Error counting total guests:", error);
        }
    }, []);

    useEffect(() => {
        refreshTotalAllCount();
    }, [refreshTotalAllCount]);

    // --- DATA FETCHING (LAZY PAGINATION 100 PER PAGE) ---
    const fetchPageData = useCallback(async (page, filters) => {
        if (pageCacheRef.current[page]) {
            setPageGuests(pageCacheRef.current[page]);
            setIsLoading(false);
            setIsPageLoading(false);
            return;
        }

        if (!hasLoadedOnceRef.current) {
            setIsLoading(true);
        } else {
            setIsPageLoading(true);
        }

        try {
            const tamuRef = collection(db, "tamu");
            const dateConstraints = buildDateConstraints(filters);

            // Hitung total hasil sesuai filter saat memuat halaman 1 atau cache count belum ada
            if (page === 1 || Object.keys(pageCacheRef.current).length === 0) {
                const countQuery = query(tamuRef, ...dateConstraints);
                const countSnap = await getCountFromServer(countQuery);
                setTotalMatchedCount(countSnap.data().count);
            }

            // Pastikan cursor halaman sebelumnya tersedia jika lompat halaman
            let cursor = page > 1 ? pageLastDocRef.current[page - 1] : null;
            if (page > 1 && !cursor) {
                // Fallback: muat berurutan dari halaman terakhir yang tersedia hingga page - 1
                for (let p = 1; p < page; p++) {
                    if (!pageLastDocRef.current[p]) {
                        const prevCursor = p > 1 ? pageLastDocRef.current[p - 1] : null;
                        const qStep = prevCursor
                            ? query(tamuRef, ...dateConstraints, orderBy("createdAt", "desc"), startAfter(prevCursor), limit(guestsPerPage))
                            : query(tamuRef, ...dateConstraints, orderBy("createdAt", "desc"), limit(guestsPerPage));
                        const stepSnap = await getDocs(qStep);
                        pageCacheRef.current[p] = stepSnap.docs.map(mapGuestDoc);
                        pageLastDocRef.current[p] = stepSnap.docs[stepSnap.docs.length - 1] || null;
                    }
                }
                cursor = pageLastDocRef.current[page - 1] || null;
            }

            const q = cursor
                ? query(tamuRef, ...dateConstraints, orderBy("createdAt", "desc"), startAfter(cursor), limit(guestsPerPage))
                : query(tamuRef, ...dateConstraints, orderBy("createdAt", "desc"), limit(guestsPerPage));

            const querySnapshot = await getDocs(q);
            const guestsData = querySnapshot.docs.map(mapGuestDoc);

            pageCacheRef.current[page] = guestsData;
            pageLastDocRef.current[page] = querySnapshot.docs[querySnapshot.docs.length - 1] || null;
            setPageGuests(guestsData);
            hasLoadedOnceRef.current = true;
        } catch (error) {
            console.error("Error fetching paginated guest data:", error);
        } finally {
            setIsLoading(false);
            setIsPageLoading(false);
        }
    }, [guestsPerPage]);

    // Fetch data saat mode pencarian teks / filter bulan-tanpa-tahun aktif
    useEffect(() => {
        if (!needsClientSideFilter) {
            fetchPageData(currentPage, activeFilters);
            return;
        }

        if (searchBaseGuests !== null) {
            return;
        }

        const loadForClientFilter = async () => {
            setIsPageLoading(true);
            try {
                const tamuRef = collection(db, "tamu");
                const dateConstraints = buildDateConstraints(activeFilters);
                const q = query(tamuRef, ...dateConstraints, orderBy("createdAt", "desc"));
                const querySnapshot = await getDocs(q);
                setSearchBaseGuests(querySnapshot.docs.map(mapGuestDoc));
            } catch (error) {
                console.error("Error fetching guests for search/filter:", error);
            } finally {
                setIsLoading(false);
                setIsPageLoading(false);
            }
        };

        loadForClientFilter();
    }, [needsClientSideFilter, currentPage, activeFilters, searchBaseGuests, fetchPageData]);

    // --- DATA PROCESSING & FILTERING (untuk mode pencarian/bulan-tanpa-tahun) ---
    const filteredSearchGuests = useMemo(() => {
        if (!needsClientSideFilter || !searchBaseGuests) return [];

        return searchBaseGuests.filter(guest => {
            const matchesSearch = !filterSearch.trim() ||
                (guest.nama_tamu?.toLowerCase() || '').includes(filterSearch.toLowerCase()) ||
                (guest.instansi?.toLowerCase() || '').includes(filterSearch.toLowerCase());

            if (!matchesSearch) return false;

            if (activeFilters?.month && !activeFilters?.year && !(activeFilters?.startDate && activeFilters?.endDate)) {
                if (!guest.createdAt) return false;
                const guestDate = new Date(guest.createdAt);
                return (guestDate.getMonth() + 1) == activeFilters.month;
            }

            return true;
        });
    }, [needsClientSideFilter, searchBaseGuests, filterSearch, activeFilters]);

    // --- FUNGSI UNTUK MENGAMBIL SEMUA DATA SAAT CETAK PDF / CSV ---
    const fetchAllGuestsForExport = useCallback(async () => {
        const tamuRef = collection(db, "tamu");
        const dateConstraints = buildDateConstraints(activeFilters);
        const q = query(tamuRef, ...dateConstraints, orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);
        let allMatched = querySnapshot.docs.map(mapGuestDoc);

        if (filterSearch.trim()) {
            const term = filterSearch.toLowerCase();
            allMatched = allMatched.filter(guest =>
                (guest.nama_tamu?.toLowerCase() || '').includes(term) ||
                (guest.instansi?.toLowerCase() || '').includes(term)
            );
        }

        if (activeFilters?.month && !activeFilters?.year && !(activeFilters?.startDate && activeFilters?.endDate)) {
            allMatched = allMatched.filter(guest => {
                if (!guest.createdAt) return false;
                return (new Date(guest.createdAt).getMonth() + 1) == activeFilters.month;
            });
        }

        return allMatched;
    }, [activeFilters, filterSearch]);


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
            resetLazyCache();
            setActiveFilters(filters);
            setCurrentPage(1); // Reset to first page after applying filters
        }
        setIsFilterVisible(false);
    };

    const handleResetFilters = () => {
        resetLazyCache();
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
    const totalResults = needsClientSideFilter ? filteredSearchGuests.length : totalMatchedCount;
    const currentGuests = needsClientSideFilter
        ? filteredSearchGuests.slice(indexOfFirstGuest, indexOfLastGuest)
        : pageGuests;
    const totalPages = Math.max(1, Math.ceil(totalResults / guestsPerPage));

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

    const [isSyncingSheet, setIsSyncingSheet] = useState(false);
    const [sheetSyncStatus, setSheetSyncStatus] = useState('');

    const handleDeleteGuest = async () => {
        try {
            if (deleteMode === "single" && guestToDelete) {
                // 🔹 Hapus satu tamu
                await deleteDoc(doc(db, "tamu", guestToDelete));
                deleteGuestsFromSheet([guestToDelete]);
                setPageGuests(prev => prev.filter(guest => guest.id !== guestToDelete));
                setSearchBaseGuests(prev => prev ? prev.filter(guest => guest.id !== guestToDelete) : null);
                resetLazyCache();
                await Promise.all([
                    fetchPageData(currentPage, activeFilters),
                    refreshTotalAllCount(),
                ]);
            } else if (deleteMode === "bulk" && selectedGuests.length > 0) {
                // 🔹 Hapus banyak tamu
                const idsToDelete = [...selectedGuests];
                const deletePromises = idsToDelete.map(id => deleteDoc(doc(db, "tamu", id)));
                await Promise.all(deletePromises);
                deleteGuestsFromSheet(idsToDelete);
                setPageGuests(prev => prev.filter(guest => !idsToDelete.includes(guest.id)));
                setSearchBaseGuests(prev => prev ? prev.filter(guest => !idsToDelete.includes(guest.id)) : null);
                setSelectedGuests([]);
                resetLazyCache();
                await Promise.all([
                    fetchPageData(currentPage, activeFilters),
                    refreshTotalAllCount(),
                ]);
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
                sheetSynced: false,
            };

            // Kirim update ke Firestore
            await updateDoc(guestRef, dataToUpdate);

            // Sinkronkan perubahan ke Google Spreadsheet
            syncGuestToSheet({
                id: updatedGuest.id,
                tanggal: updatedGuest.tanggal,
                jam: updatedGuest.jam,
                nama_tamu: updatedGuest.nama_tamu,
                no_hp: updatedGuest.no_hp,
                instansi: updatedGuest.instansi,
                keperluan: updatedGuest.keperluan,
                diinput_oleh: updatedGuest.diinput_oleh || user.uid,
                firebaseSynced: "SYNCED",
                updatedAt: new Date().toISOString(),
            }).then((synced) => {
                if (synced) {
                    updateDoc(guestRef, { sheetSynced: true }).catch(() => {});
                }
            });

            // Buat objek baru untuk update state lokal agar UI sinkron
            const finalUpdatedGuest = {
                ...updatedGuest, // Ambil data lama (seperti id, createdAt, diinput_oleh)
                ...dataToUpdate, // Timpa dengan data yang baru diupdate
            };

            setPageGuests(prevGuests =>
                prevGuests.map(g => (g.id === finalUpdatedGuest.id ? finalUpdatedGuest : g))
            );
            if (pageCacheRef.current[currentPage]) {
                pageCacheRef.current[currentPage] = pageCacheRef.current[currentPage].map(g =>
                    g.id === finalUpdatedGuest.id ? finalUpdatedGuest : g
                );
            }
            setSearchBaseGuests(prevGuests =>
                prevGuests ? prevGuests.map(g => (g.id === finalUpdatedGuest.id ? finalUpdatedGuest : g)) : null
            );


            setIsModalEditGuestOpen(false);

        } catch (error) {
            console.error("Error updating guest:", error);
            alert("Gagal memperbarui data tamu: " + error.message);
        }
    };

    const handleClearData = async() => {}
    const handleHideWarning = async() => {}

    // Sinkronkan data Firestore yang belum masuk ke Google Spreadsheet (sheetSynced !== true)
    const handleSyncToSheet = async () => {
        setIsSyncingSheet(true);
        setSheetSyncStatus("Memeriksa data yang belum sinkron ke Google Spreadsheet...");
        try {
            const snap = await getDocs(query(collection(db, "tamu"), orderBy("createdAt", "desc")));
            const unsyncedDocs = snap.docs.filter((d) => d.data().sheetSynced !== true);

            if (unsyncedDocs.length === 0) {
                setSheetSyncStatus("✅ Semua data di Firebase sudah tersinkron ke Google Spreadsheet.");
                return;
            }

            const chunkSize = 100;
            let totalProcessed = 0;

            for (let i = 0; i < unsyncedDocs.length; i += chunkSize) {
                const chunk = unsyncedDocs.slice(i, i + chunkSize);
                const records = chunk.map((d) => {
                    const data = d.data();
                    return {
                        id: d.id,
                        tanggal: data.tanggal || "",
                        jam: data.jam || "",
                        nama_tamu: data.nama_tamu || "",
                        no_hp: data.no_hp || "",
                        instansi: data.instansi || "",
                        keperluan: data.keperluan || "",
                        diinput_oleh: data.diinput_oleh || "",
                        firebaseSynced: "SYNCED",
                        updatedAt: new Date().toISOString(),
                    };
                });

                await syncGuestsBatchToSheet(records);

                const batch = writeBatch(db);
                chunk.forEach((d) => batch.update(d.ref, { sheetSynced: true }));
                await batch.commit();

                totalProcessed += chunk.length;
                setSheetSyncStatus(`Menyinkronkan ${totalProcessed}/${unsyncedDocs.length} data ke Spreadsheet...`);
            }

            setSheetSyncStatus(`✅ Berhasil menyinkronkan ${totalProcessed} data ke Google Spreadsheet.`);
        } catch (error) {
            console.error("Sync ke Spreadsheet gagal:", error);
            setSheetSyncStatus(`❌ Gagal sinkron ke Spreadsheet: ${error.message}`);
        } finally {
            setIsSyncingSheet(false);
        }
    };

    // Tarik data PENDING dari Google Spreadsheet (saat Firebase sebelumnya error/limit) ke Firestore
    const handlePullPendingFromSheet = async () => {
        setIsSyncingSheet(true);
        setSheetSyncStatus("Memeriksa data pending di Google Spreadsheet...");
        try {
            const pendingRecords = await fetchPendingFromSheet();
            if (pendingRecords.length === 0) {
                setSheetSyncStatus("✅ Tidak ada data pending di Google Spreadsheet.");
                return;
            }

            const syncedItems = [];
            for (const rec of pendingRecords) {
                const parsedDate = rec.tanggal ? new Date(`${rec.tanggal}T${rec.jam || "00:00:00"}`) : new Date();
                const docRef = await addDoc(collection(db, "tamu"), {
                    tanggal: rec.tanggal,
                    jam: rec.jam,
                    nama_tamu: rec.nama_tamu,
                    no_hp: rec.no_hp,
                    instansi: rec.instansi,
                    keperluan: rec.keperluan,
                    diinput_oleh: rec.diinput_oleh || user?.uid || "sheet_recovery",
                    sheetSynced: true,
                    createdAt: Timestamp.fromDate(isNaN(parsedDate.getTime()) ? new Date() : parsedDate),
                });
                syncedItems.push({ oldId: rec.id, newId: docRef.id });
            }

            await markSheetRowsSynced(syncedItems);
            resetLazyCache();
            await Promise.all([
                fetchPageData(1, activeFilters),
                refreshTotalAllCount(),
            ]);
            setCurrentPage(1);
            setSheetSyncStatus(`✅ Berhasil memulihkan ${syncedItems.length} data pending dari Spreadsheet ke Firebase.`);
        } catch (error) {
            console.error("Tarik pending dari Spreadsheet gagal:", error);
            setSheetSyncStatus(`❌ Gagal menarik data pending: ${error.message}`);
        } finally {
            setIsSyncingSheet(false);
        }
    };




    if (isLoading) {
        return <LoadingScreen />;
    }

    // --- RENDER ---
    return (
        <div className="space-y-5">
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
            {/* Header halaman */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141416]">
                        Data Buku Tamu
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Kementerian Agama Kota Medan • {currentDate}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                    <a
                        href={GOOGLE_SHEETS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200/80 text-xs font-semibold text-[#141416] hover:bg-slate-50 transition-colors"
                    >
                        <span>Buka Google Spreadsheet</span>
                        <span aria-hidden="true">↗</span>
                    </a>
                    <button
                        type="button"
                        onClick={() => setIsModalCetak(true)}
                        className="min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#141416] text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-slate-800 transition-colors"
                    >
                        <PrintIcon className="h-4 w-4" />
                        <span>Cetak / Ekspor</span>
                    </button>
                </div>
            </div>

            {/* Panel kontrol pencarian, filter, dan cadangan Google Sheet */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/70 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="relative w-full lg:max-w-sm">
                        <input
                            type="text"
                            placeholder="Cari nama atau instansi..."
                            value={filterSearch}
                            onChange={(e) => {
                                setFilterSearch(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full min-h-[44px] pl-10 pr-4 py-2 bg-[#F4F5F7] border border-slate-200 rounded-xl text-sm text-[#141416] placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-[#141416] transition-colors"
                        />
                        <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setIsFilterVisible((visible) => !visible)}
                                aria-expanded={isFilterVisible}
                                aria-controls="guest-filter-panel"
                                className="min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#F4F5F7] hover:bg-slate-200/70 text-[#141416] text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
                            >
                                <FilterIcon className="h-4 w-4" />
                                <span>{isFilterVisible ? 'Tutup Filter' : 'Filter Data'}</span>
                            </button>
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
                        </div>
                        <button
                            type="button"
                            onClick={handleSyncToSheet}
                            disabled={isSyncingSheet}
                            title="Salin seluruh data tamu yang belum masuk ke Google Spreadsheet"
                            className="min-h-[44px] inline-flex items-center justify-center bg-emerald-600 text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50"
                        >
                            {isSyncingSheet ? "Memproses..." : "Cadangkan ke Google Sheet"}
                        </button>
                        <button
                            type="button"
                            onClick={handlePullPendingFromSheet}
                            disabled={isSyncingSheet}
                            title="Ambil data tamu yang sempat tersimpan sementara di Google Sheet saat sistem gangguan"
                            className="min-h-[44px] inline-flex items-center justify-center bg-amber-500 text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-amber-600 transition-colors disabled:opacity-50"
                        >
                            Pulihkan Data dari Sheet
                        </button>
                    </div>
                </div>

                <p className="text-xs text-slate-500">
                    <span className="font-semibold text-emerald-700">Cadangkan ke Google Sheet:</span> menyalin data tamu lama atau terlewat ke Spreadsheet.{" "}
                    <span className="font-semibold text-amber-700">Pulihkan Data dari Sheet:</span> mengambil data tamu yang sempat tersimpan di Spreadsheet saat sistem utama gangguan.
                </p>

                {sheetSyncStatus && (
                    <div className="px-4 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 text-xs text-[#141416] flex items-center justify-between">
                        <span>{sheetSyncStatus}</span>
                        <button onClick={() => setSheetSyncStatus('')} className="text-slate-500 hover:text-[#141416] font-semibold ml-4">
                            Tutup
                        </button>
                    </div>
                )}
            </div>

                    <div className='w-full my-10'>
                        {status && (
                            <GuestDataStatusAlert
                                status={status}
                                totalGuests={totalAllGuestsCount}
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
                    {isPageLoading && (
                        <div className="mb-3 text-sm text-indigo-700 font-medium">
                            Memuat data halaman {currentPage}...
                        </div>
                    )}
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
                    <div className="bg-white rounded-2xl px-5 py-4 border border-slate-200/70 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-xs text-slate-500 tabular-nums">
                            Menampilkan <span className="font-semibold text-[#141416]">{totalResults > 0 ? indexOfFirstGuest + 1 : 0}</span> - <span className="font-semibold text-[#141416]">{Math.min(indexOfLastGuest, totalResults)}</span> dari <span className="font-semibold text-[#141416]">{totalResults}</span> hasil
                        </div>
                        <Pagination currentPage={currentPage} totalPages={totalPages} onNext={handleNextPage} onPrev={handlePrevPage} />
                    </div>

            <ExportGuestbookModal
                isOpen={isModalCetak} 
                guests={currentGuests}
                onFetchAllForExport={fetchAllGuestsForExport}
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


