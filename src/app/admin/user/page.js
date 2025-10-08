"use client";

import React, { useState, useEffect } from 'react';

// --- Icon Components (Self-contained SVGs) ---
const SearchIcon = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
);

const EditIcon = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
    </svg>
);

const DeleteIcon = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        <line x1="10" y1="11" x2="10" y2="17"></line>
        <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
);

const CheckCircleIcon = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
);


const ChevronLeftIcon = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="15 18 9 12 15 6"></polyline>
    </svg>
);

const ChevronRightIcon = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 18 15 12 9 6"></polyline>
    </svg>
);

// --- Mock Data ---
const mockUsers = [
    { uid: "Wd8x...zY2", email: "ahmad.fauzi@kemenag.go.id", nama_lengkap: "Ahmad Fauzi, S.Ag", role: "admin", status: "verified", terdaftar_pada: "2024-10-27T10:00:00Z" },
    { uid: "aB1c...dE3", email: "siti.nurhaliza@kemenag.go.id", nama_lengkap: "Siti Nurhaliza, M.Pd.I", role: "pegawai", status: "verified", terdaftar_pada: "2024-09-15T14:30:00Z" },
    { uid: "fG4h...iJ5", email: "budi.santoso@kemenag.go.id", nama_lengkap: "Budi Santoso", role: "pegawai", status: "not verified", terdaftar_pada: "2024-08-01T09:00:00Z" },
    { uid: "kL6m...nO7", email: "dewi.lestari@kemenag.go.id", nama_lengkap: "Dr. Dewi Lestari", role: "admin", status: "verified", terdaftar_pada: "2023-11-20T11:45:00Z" },
    { uid: "pQ8r...sT9", email: "eko.prasetyo@kemenag.go.id", nama_lengkap: "Eko Prasetyo, S.Kom", role: "pegawai", status: "verified", terdaftar_pada: "2023-10-05T16:20:00Z" },
    { uid: "uV0w...xY1", email: "rina.maharani@kemenag.go.id", nama_lengkap: "Rina Maharani", role: "pegawai", status: "verified", terdaftar_pada: "2023-05-12T08:10:00Z" },
    { uid: "zZ2a...bC3", email: "hasanuddin@kemenag.go.id", nama_lengkap: "Hasanuddin, Lc., M.A.", role: "pegawai", status: "not verified", terdaftar_pada: "2023-02-18T13:00:00Z" },
];

const mockUnverifiedUsers = [
    { uid: "xY1z...aB2", email: "calon.pegawai1@email.com", nama_lengkap: "Calon Pegawai Satu", terdaftar_pada: "2025-01-10T09:30:00Z" },
    { uid: "cD3e...fG4", email: "calon.pegawai2@email.com", nama_lengkap: "Calon Pegawai Dua", terdaftar_pada: "2025-01-09T15:00:00Z" },
    { uid: "hI5j...kL6", email: "calon.pegawai3@email.com", nama_lengkap: "Calon Pegawai Tiga", terdaftar_pada: "2025-01-08T11:20:00Z" },
];


// --- Helper Functions ---
const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
};

// --- Main Component ---
export default function UserPage() {
    const [users] = useState(mockUsers);
    const [unverifiedUsers, setUnverifiedUsers] = useState(mockUnverifiedUsers);
    const [currentDate, setCurrentDate] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const usersPerPage = 5;

    const [unverifiedCurrentPage, setUnverifiedCurrentPage] = useState(1);
    const unverifiedUsersPerPage = 3;

    useEffect(() => {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        setCurrentDate(new Date().toLocaleDateString('id-ID', options));
    }, []);

    // Pagination logic for verified users
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = users.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(users.length / usersPerPage);

    const handleNextPage = () => { if (currentPage < totalPages) setCurrentPage(currentPage + 1); };
    const handlePrevPage = () => { if (currentPage > 1) setCurrentPage(currentPage - 1); };

    // Pagination logic for unverified users
    const indexOfLastUnverifiedUser = unverifiedCurrentPage * unverifiedUsersPerPage;
    const indexOfFirstUnverifiedUser = indexOfLastUnverifiedUser - unverifiedUsersPerPage;
    const currentUnverifiedUsers = unverifiedUsers.slice(indexOfFirstUnverifiedUser, indexOfLastUnverifiedUser);
    const totalUnverifiedPages = Math.ceil(unverifiedUsers.length / unverifiedUsersPerPage);

    const handleNextUnverifiedPage = () => { if (unverifiedCurrentPage < totalUnverifiedPages) setUnverifiedCurrentPage(unverifiedCurrentPage + 1); };
    const handlePrevUnverifiedPage = () => { if (unverifiedCurrentPage > 1) setUnverifiedCurrentPage(unverifiedCurrentPage - 1); };


    const getRoleBadge = (role) => {
        return role.toLowerCase() === 'admin' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800';
    };

    const getStatusBadge = (status) => {
        return status.toLowerCase() === 'verified' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800';
    };

    return (
        <div className="w-full h-full bg-white rounded-xl shadow-md overflow-hidden">
            <div className="p-6 sm:p-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-8">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Manajemen Pengguna</h1>
                        <p className="text-gray-500 mt-1">Kelola data pengguna Kementerian Agama Kota Medan.</p>
                    </div>
                    <div className="mt-4 sm:mt-0 text-sm sm:text-base text-gray-600 bg-gray-100 px-4 py-2 rounded-lg">
                        {currentDate}
                    </div>
                </div>

                {/* Filters Box */}
                <div className="border border-gray-200 rounded-lg p-4 mb-8">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">Filter Opsi</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="relative lg:col-span-1">
                            <input type="text" placeholder="Cari pengguna..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition" />
                            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <input type="date" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition text-gray-500" />
                            <input type="date" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition text-gray-500" />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition bg-white text-gray-500">
                                <option>Pilih Bulan</option>
                                {[...Array(12)].map((_, i) => <option key={i} value={i + 1}>{new Date(0, i).toLocaleString('id-ID', { month: 'long' })}</option>)}
                            </select>
                            <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition bg-white text-gray-500">
                                <option>Pilih Tahun</option>
                                {[...Array(5)].map((_, i) => <option key={i} value={new Date().getFullYear() - i}>{new Date().getFullYear() - i}</option>)}
                            </select>
                        </div>
                        <button className="w-full bg-emerald-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-emerald-700 transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500">
                            Terapkan Filter
                        </button>
                    </div>
                </div>

                {/* Verified Users Table */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Lengkap</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal Terdaftar</th>
                                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {currentUsers.map((user) => (
                                <tr key={user.uid} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-medium text-gray-900">{user.nama_lengkap}</div><div className="text-sm text-gray-500">{user.email}</div></td>
                                    <td className="px-6 py-4 whitespace-nowrap"><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleBadge(user.role)}`}>{user.role}</span></td>
                                    <td className="px-6 py-4 whitespace-nowrap"><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(user.status)}`}>{user.status}</span></td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(user.terdaftar_pada)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                        <div className="flex items-center justify-center space-x-3">
                                            <button className="text-gray-400 hover:text-blue-600 transition" aria-label="Edit user"><EditIcon className="h-5 w-5" /></button>
                                            <button className="text-gray-400 hover:text-red-600 transition" aria-label="Delete user"><DeleteIcon className="h-5 w-5" /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="mt-6 flex items-center justify-between">
                    <div className="text-sm text-gray-600">Menampilkan <span className="font-medium">{indexOfFirstUser + 1}</span> - <span className="font-medium">{Math.min(indexOfLastUser, users.length)}</span> dari <span className="font-medium">{users.length}</span> hasil</div>
                    <div className="flex items-center space-x-2">
                        <button onClick={handlePrevPage} disabled={currentPage === 1} className="p-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"><ChevronLeftIcon className="h-5 w-5" /></button>
                        <span className="text-sm text-gray-700">Halaman {currentPage} dari {totalPages}</span>
                        <button onClick={handleNextPage} disabled={currentPage === totalPages} className="p-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"><ChevronRightIcon className="h-5 w-5" /></button>
                    </div>
                </div>

                {/* Divider */}
                <div className="my-12 border-t border-gray-200"></div>

                {/* Unverified Users Table */}
                <div>
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Pengguna yang Belum Terverifikasi</h2>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Lengkap</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal Pendaftaran</th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {currentUnverifiedUsers.map((user) => (
                                    <tr key={user.uid} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-medium text-gray-900">{user.nama_lengkap}</div><div className="text-sm text-gray-500">{user.email}</div></td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(user.terdaftar_pada)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            <div className="flex items-center justify-center space-x-3">
                                                <button className="text-gray-400 hover:text-green-600 transition" aria-label="Accept user"><CheckCircleIcon className="h-5 w-5" /></button>
                                                <button className="text-gray-400 hover:text-red-600 transition" aria-label="Delete user"><DeleteIcon className="h-5 w-5" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="mt-6 flex items-center justify-between">
                        <div className="text-sm text-gray-600">Menampilkan <span className="font-medium">{indexOfFirstUnverifiedUser + 1}</span> - <span className="font-medium">{Math.min(indexOfLastUnverifiedUser, unverifiedUsers.length)}</span> dari <span className="font-medium">{unverifiedUsers.length}</span> hasil</div>
                        <div className="flex items-center space-x-2">
                            <button onClick={handlePrevUnverifiedPage} disabled={unverifiedCurrentPage === 1} className="p-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"><ChevronLeftIcon className="h-5 w-5" /></button>
                            <span className="text-sm text-gray-700">Halaman {unverifiedCurrentPage} dari {totalUnverifiedPages}</span>
                            <button onClick={handleNextUnverifiedPage} disabled={unverifiedCurrentPage === totalUnverifiedPages} className="p-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"><ChevronRightIcon className="h-5 w-5" /></button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

