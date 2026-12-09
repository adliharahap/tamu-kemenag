"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { collection, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../../../utils/firebase';

// Import components (pastikan path ini benar)
import Pagination from '../../../../components/Pagination';
import FilterPanel from '../../../../components/FilterPanel';
import UserTable from '../../../../components/UserTable';
import { CheckCircleIcon, ChevronLeftIcon, ChevronRightIcon, DeleteIcon, FilterIcon, PrintIcon, SearchIcon } from '../../../../components/Icons';
import LoadingScreen from '@/app/LoadingPage';
import { VerifUserModal } from './components/VerifUserModal';
import { EditUserModal } from './components/EditUserModal';
import { DeleteUserModal } from './components/DeleteUserModal';

export default function UserManagementPage() {
    // --- STATE MANAGEMENT ---
    const [allUsers, setAllUsers] = useState([]); // State untuk menyimpan semua data asli dari Firestore
    const [isLoading, setIsLoading] = useState(true);
    const [currentDate, setCurrentDate] = useState('');

    // --- Filter and Search State ---
    const [filterSearch, setFilterSearch] = useState("");
    const [isFilterVisible, setIsFilterVisible] = useState(false);
    
    // State untuk input di filter panel
    const [filterStartDate, setFilterStartDate] = useState("");
    const [filterEndDate, setFilterEndDate] = useState("");
    const [filterMonth, setFilterMonth] = useState("");
    const [filterYear, setFilterYear] = useState("");
    
    // State untuk filter yang sedang aktif
    const [activeFilters, setActiveFilters] = useState(null);
    const [filterMessage, setFilterMessage] = useState("");

    // --- Modal State user not verified ---
    const [isModalVerifUserOpen, setIsModalVerifUserOpen] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const handleOpenVerifUserModal = (userId) => {
        setSelectedUserId(userId);
        setIsModalVerifUserOpen(true);
    };


    // modal state untuk edit data user
    const [isModalEditUserOpen, setIsModalEditUserOpen] = useState(false);
    const [editUserData, setEditUserData] = useState(null);
    const handleOpenEditUserModal = (user) => {
        setEditUserData(user);
        setIsModalEditUserOpen(true);
    };

  const handleUpdatedUser = async (updatedUser) => {
    try {
      const userRef = doc(db, "users", updatedUser.id);
      await updateDoc(userRef, {
        name: updatedUser.name,
        role: updatedUser.role,
        status: updatedUser.status,
      });
      // update state lokal
      setAllUsers(prev =>
        prev.map(u => (u.id === updatedUser.id ? updatedUser : u))
      );
      setIsModalEditUserOpen(false);
    } catch (error) {
      console.error("Error updating user:", error);
      alert("Gagal memperbarui data pengguna: " + error.message);
    }
  };

    //   modal state untuk delete user
    const [isModalDeleteUserOpen, setIsModalDeleteUserOpen] = useState(false);
    const handleOpenDeleteUserModal = (userId) => {
        setSelectedUserId(userId);
        setIsModalDeleteUserOpen(true);
    };

    // --- Pagination State ---
    const [currentPage, setCurrentPage] = useState(1);
    const usersPerPage = 10;
    const [unverifiedCurrentPage, setUnverifiedCurrentPage] = useState(1);
    const unverifiedUsersPerPage = 3;

    // --- DATA FETCHING ---
    const fetchAllUserData = async () => {
        setIsLoading(true);
        try {
            const querySnapshot = await getDocs(collection(db, "users"));
            const usersData = querySnapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    registeredAt: data.registeredAt?.toDate ? data.registeredAt.toDate().toISOString() : null
                };
            });
            setAllUsers(usersData);
        } catch (error) {
            console.error("Error fetching user data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAllUserData();
    }, []);

    // --- DATA PROCESSING & FILTERING ---
    const { verifiedUsers, unverifiedUsers } = useMemo(() => {
        const verified = allUsers.filter(user => user.status !== 'not verified');
        const unverified = allUsers.filter(user => user.status === 'not verified');
        return { verifiedUsers: verified, unverifiedUsers: unverified };
    }, [allUsers]);

    const filteredVerifiedUsers = useMemo(() => {
        let filtered = verifiedUsers.filter(user =>
            user.name.toLowerCase().includes(filterSearch.toLowerCase()) ||
            user.email.toLowerCase().includes(filterSearch.toLowerCase()) ||
            user.status.toLowerCase().includes(filterSearch.toLowerCase()) ||
            user.role.toLowerCase().includes(filterSearch.toLowerCase())
        );

        if (activeFilters) {
            filtered = filtered.filter(user => {
                if (!user.registeredAt) return false;
                const registrationDate = new Date(user.registeredAt);
                
                const startDate = activeFilters.startDate ? new Date(activeFilters.startDate) : null;
                if(startDate) startDate.setHours(0,0,0,0);

                const endDate = activeFilters.endDate ? new Date(activeFilters.endDate) : null;
                if(endDate) endDate.setHours(23,59,59,999);

                const passesDateRange = !startDate || !endDate || (registrationDate >= startDate && registrationDate <= endDate);
                const passesMonth = !activeFilters.month || (registrationDate.getMonth() + 1) == activeFilters.month;
                const passesYear = !activeFilters.year || registrationDate.getFullYear() == activeFilters.year;
                
                return passesDateRange && passesMonth && passesYear;
            });
        }
        return filtered;
    }, [verifiedUsers, filterSearch, activeFilters]);

    const filteredUnverifiedUsers = useMemo(() => {
        // Logika serupa untuk pengguna yang belum diverifikasi
        let filtered = unverifiedUsers.filter(user =>
            user.name.toLowerCase().includes(filterSearch.toLowerCase()) ||
            user.email.toLowerCase().includes(filterSearch.toLowerCase())
        );

        if (activeFilters) {
             filtered = filtered.filter(user => {
                if (!user.registeredAt) return false;
                const registrationDate = new Date(user.registeredAt);
                
                const startDate = activeFilters.startDate ? new Date(activeFilters.startDate) : null;
                if(startDate) startDate.setHours(0,0,0,0);

                const endDate = activeFilters.endDate ? new Date(activeFilters.endDate) : null;
                if(endDate) endDate.setHours(23,59,59,999);

                const passesDateRange = !startDate || !endDate || (registrationDate >= startDate && registrationDate <= endDate);
                const passesMonth = !activeFilters.month || (registrationDate.getMonth() + 1) == activeFilters.month;
                const passesYear = !activeFilters.year || registrationDate.getFullYear() == activeFilters.year;
                
                return passesDateRange && passesMonth && passesYear;
            });
        }
        return filtered;
    }, [unverifiedUsers, filterSearch, activeFilters]);
    
    // --- UTILS & HANDLERS ---
    useEffect(() => {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        setCurrentDate(new Date().toLocaleDateString('id-ID', options));
    }, []);

    const formatDate = (dateString) => {
        if (!dateString) return 'Tanggal tidak valid';
        const date = new Date(dateString);
        if (isNaN(date)) return 'Tanggal tidak valid';
        return date.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    const handlePrint = () => window.print();

    const handleApplyFilters = () => {
        const filters = {
            startDate: filterStartDate,
            endDate: filterEndDate,
            month: filterMonth,
            year: filterYear,
        };
        if (Object.values(filters).some(val => val !== "")) {
            setActiveFilters(filters);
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

    const handleVerifyUser = async (userId) => {
        try {
            const userRef = doc(db, "users", userId);
            await updateDoc(userRef, { role: "pegawai", status: "verified" });
            setAllUsers(prev => prev.map(user => user.id === userId ? { ...user, role: "pegawai", status: "verified" } : user));
        } catch (error) {
            console.error("Error verifying user:", error);
        }
    };

    const handleDeleteUser = async (userId) => {
        try {
            await deleteDoc(doc(db, "users", userId));
            setAllUsers(prev => prev.filter(user => user.id !== userId));
        } catch (error) {
            console.error("Error deleting user:", error);
            alert("Gagal menghapus pengguna: " + error.message);
        }
    };

    // --- PAGINATION LOGIC ---
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = filteredVerifiedUsers.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(filteredVerifiedUsers.length / usersPerPage);

    const indexOfLastUnverifiedUser = unverifiedCurrentPage * unverifiedUsersPerPage;
    const indexOfFirstUnverifiedUser = indexOfLastUnverifiedUser - unverifiedUsersPerPage;
    const currentUnverifiedUsers = filteredUnverifiedUsers.slice(indexOfFirstUnverifiedUser, indexOfLastUnverifiedUser);
    const totalUnverifiedPages = Math.ceil(filteredUnverifiedUsers.length / unverifiedUsersPerPage);

    const handleNextPage = () => { if (currentPage < totalPages) setCurrentPage(currentPage + 1); };
    const handlePrevPage = () => { if (currentPage > 1) setCurrentPage(currentPage - 1); };
    const handleNextUnverifiedPage = () => { if (unverifiedCurrentPage < totalUnverifiedPages) setUnverifiedCurrentPage(unverifiedCurrentPage + 1); };
    const handlePrevUnverifiedPage = () => { if (unverifiedCurrentPage > 1) setUnverifiedCurrentPage(unverifiedCurrentPage - 1); };

    if (isLoading) {
        return <LoadingScreen />;
    }

    return (
        <div className="space-y-5">
            {/* Header & ringkasan jumlah pengguna */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141416]">
                        Manajemen Pengguna
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Kementerian Agama Kota Medan • {currentDate}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-slate-200/70">
                    <p className="text-xs font-medium text-slate-500">Total Akun Terdaftar</p>
                    <p className="text-2xl font-bold text-[#141416] mt-1 tabular-nums">{allUsers.length}</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200/70">
                    <p className="text-xs font-medium text-slate-500">Sudah Terverifikasi</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1 tabular-nums">{verifiedUsers.length}</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200/70">
                    <p className="text-xs font-medium text-slate-500">Menunggu Verifikasi</p>
                    <p className="text-2xl font-bold text-amber-600 mt-1 tabular-nums">{unverifiedUsers.length}</p>
                </div>
            </div>

            {/* Pencarian & filter */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative w-full sm:max-w-sm">
                    <input
                        type="text"
                        placeholder="Cari nama atau email..."
                        value={filterSearch}
                        onChange={(e) => setFilterSearch(e.target.value)}
                        className="w-full min-h-[44px] pl-10 pr-4 py-2 bg-[#F4F5F7] border border-slate-200 rounded-xl text-sm text-[#141416] placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-[#141416] transition-colors"
                    />
                    <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                </div>
                {!isFilterVisible && (
                    <button
                        type="button"
                        onClick={() => setIsFilterVisible(true)}
                        className="min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#F4F5F7] hover:bg-slate-200/70 text-[#141416] text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
                    >
                        <FilterIcon className="h-4 w-4" />
                        <span>Filter Data</span>
                    </button>
                )}
            </div>

            {activeFilters && (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-blue-50 border border-blue-200 text-blue-900 p-4 rounded-2xl">
                    <div className="flex items-center gap-2.5">
                        <FilterIcon className="h-4 w-4 text-blue-600 shrink-0" />
                        <p className="text-xs sm:text-sm">
                            <span className="font-semibold">Filter Aktif:</span> {filterMessage}
                        </p>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                        <button onClick={() => setIsFilterVisible(true)} className="text-xs font-semibold text-blue-700 hover:text-blue-900 px-3 py-1.5 rounded-lg">
                            Ubah
                        </button>
                        <button onClick={handleResetFilters} className="text-xs font-semibold bg-blue-100 text-blue-800 px-3 py-1.5 rounded-lg hover:bg-blue-200">
                            Hapus Filter
                        </button>
                    </div>
                </div>
            )}

            <FilterPanel isVisible={isFilterVisible} onClose={() => setIsFilterVisible(false)} onApply={handleApplyFilters} startDate={filterStartDate} onStartDateChange={setFilterStartDate} endDate={filterEndDate} onEndDateChange={setFilterEndDate} month={filterMonth} onMonthChange={setFilterMonth} year={filterYear} onYearChange={setFilterYear}/>

            {/* Pengguna terverifikasi */}
            <div className="space-y-3">
                <h2 className="text-base font-semibold text-[#141416]">Pengguna Terverifikasi</h2>
                <UserTable
                    users={currentUsers}
                    formatDate={formatDate}
                    handleUpdateUser={handleOpenEditUserModal}
                    handleOpenDeleteUserModal={handleOpenDeleteUserModal}
                />
                <div className="bg-white rounded-2xl px-5 py-4 border border-slate-200/70 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-xs text-slate-500 tabular-nums">
                        Menampilkan <span className="font-semibold text-[#141416]">{filteredVerifiedUsers.length > 0 ? indexOfFirstUser + 1 : 0}</span> - <span className="font-semibold text-[#141416]">{Math.min(indexOfLastUser, filteredVerifiedUsers.length)}</span> dari <span className="font-semibold text-[#141416]">{filteredVerifiedUsers.length}</span> hasil
                    </div>
                    <Pagination currentPage={currentPage} totalPages={totalPages} onNext={handleNextPage} onPrev={handlePrevPage} />
                </div>
            </div>

            {/* Pengguna belum terverifikasi */}
            <div className="space-y-3 pt-2">
                <h2 className="text-base font-semibold text-[#141416]">Menunggu Verifikasi</h2>
                <div className="bg-white rounded-2xl border border-slate-200/70 overflow-hidden">
                    <div className="md:hidden divide-y divide-slate-100">
                        {currentUnverifiedUsers.length > 0 ? currentUnverifiedUsers.map((user) => (
                            <div key={user.id} className="p-4 flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-[#141416] truncate">{user.name}</p>
                                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                                    <span className="mt-2 inline-flex px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-amber-50 text-amber-700">
                                        {user.status}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                    <button onClick={() => handleOpenVerifUserModal(user.id)} aria-label="Terima pengguna" className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors">
                                        <CheckCircleIcon className="h-5 w-5" />
                                    </button>
                                    <button onClick={() => handleDeleteUser(user.id)} aria-label="Hapus pengguna" className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors">
                                        <DeleteIcon className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>
                        )) : (
                            <div className="p-6 text-center text-sm text-slate-500">Tidak ada pengguna yang menunggu verifikasi.</div>
                        )}
                    </div>

                    <div className="hidden md:block overflow-x-auto">
                        <table className="min-w-full">
                            <thead>
                                <tr className="border-b border-slate-100 bg-[#F4F5F7]/60">
                                    <th scope="col" className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Nama Lengkap</th>
                                    <th scope="col" className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                    <th scope="col" className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Tanggal Pendaftaran</th>
                                    <th scope="col" className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {currentUnverifiedUsers.length > 0 ? currentUnverifiedUsers.map((user) => (
                                    <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                                        <td className="px-5 py-3.5 whitespace-nowrap">
                                            <div className="text-sm font-semibold text-[#141416]">{user.name}</div>
                                            <div className="text-xs text-slate-500">{user.email}</div>
                                        </td>
                                        <td className="px-5 py-3.5 whitespace-nowrap">
                                            <span className="px-2.5 py-1 inline-flex text-xs font-semibold rounded-full bg-amber-50 text-amber-700">{user.status}</span>
                                        </td>
                                        <td className="px-5 py-3.5 whitespace-nowrap text-xs text-slate-500">{formatDate(user.registeredAt)}</td>
                                        <td className="px-5 py-3.5 whitespace-nowrap text-center">
                                            <div className="inline-flex items-center justify-center gap-1">
                                                <button onClick={() => handleOpenVerifUserModal(user.id)} className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors" aria-label="Accept user"><CheckCircleIcon className="h-5 w-5" /></button>
                                                <button onClick={() => handleDeleteUser(user.id)} className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors" aria-label="Delete user"><DeleteIcon className="h-5 w-5" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="4" className="px-5 py-6 text-center text-sm text-slate-500">Tidak ada pengguna yang menunggu verifikasi.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="bg-white rounded-2xl px-5 py-4 border border-slate-200/70 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-xs text-slate-500 tabular-nums">
                        Menampilkan <span className="font-semibold text-[#141416]">{filteredUnverifiedUsers.length > 0 ? indexOfFirstUnverifiedUser + 1 : 0}</span> - <span className="font-semibold text-[#141416]">{Math.min(indexOfLastUnverifiedUser, filteredUnverifiedUsers.length)}</span> dari <span className="font-semibold text-[#141416]">{filteredUnverifiedUsers.length}</span> hasil
                    </div>
                    <Pagination currentPage={unverifiedCurrentPage} totalPages={totalUnverifiedPages} onNext={handleNextUnverifiedPage} onPrev={handlePrevUnverifiedPage} />
                </div>
            </div>

            <VerifUserModal
                isOpen={isModalVerifUserOpen}
                onClose={() => setIsModalVerifUserOpen(false)}
                onConfirm={() => { handleVerifyUser(selectedUserId); setIsModalVerifUserOpen(false); }}
            />

            <EditUserModal
                isOpen={isModalEditUserOpen}
                onClose={() => setIsModalEditUserOpen(false)}
                onSave={handleUpdatedUser}
                userData={editUserData}
            />

            <DeleteUserModal
                isOpen={isModalDeleteUserOpen}
                onClose={() => setIsModalDeleteUserOpen(false)}
                onConfirm={() => { handleDeleteUser(selectedUserId); setIsModalDeleteUserOpen(false); }}
            />
        </div>
    );
}

