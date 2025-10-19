import React from "react";
import { DeleteIcon, EditIcon } from "./Icons";

export default function GuestTable({
    guests,
    formatDate,
    selectedGuests,
    onSelectGuest,
    onSelectAll,
    startIndex,
    onOpenEditModal,
    onOpenDeleteModal
}) {
    // Cek apakah semua tamu pada halaman ini sudah terpilih
    const isAllSelected = guests.length > 0 && selectedGuests.length === guests.length;

    return (
        // --- PERUBAHAN: Wrapper utama untuk shadow, border, dan rounded corners ---
        <div className="bg-white rounded-sm shadow-md border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full">
                    {/* --- PERUBAHAN: Header lebih tinggi, warna background, dan border bawah --- */}
                    <thead className="bg-indigo-700">
                        <tr>
                            <th className="pl-4 pr-3 py-4 text-center w-12">
                                <input
                                    type="checkbox"
                                    className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-2 focus:ring-emerald-500/50"
                                    checked={isAllSelected}
                                    onChange={onSelectAll}
                                    aria-label="Pilih semua tamu"
                                />
                            </th>
                            <th className="px-4 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">No.</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Nama & Instansi Asal</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Keperluan</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Waktu Kunjungan</th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-white uppercase tracking-wider">Aksi</th>
                        </tr>
                    </thead>
                    {/* --- PERUBAHAN: Menghapus `divide-y` dan mengandalkan border di <tr> --- */}
                    <tbody className="bg-white">
                        {guests.map((guest, index) => (
                            <tr
                                key={guest.id}
                                // --- PERUBAHAN: Logika untuk warna selang-seling (Zebra Striping) & warna saat dipilih ---
                                className={`
                                    transition-colors duration-150 border-t border-slate-100
                                    ${selectedGuests.includes(guest.id)
                                        ? 'bg-emerald-50/60 hover:bg-emerald-50/40' // Warna saat terpilih
                                        : 'even:bg-slate-50/60 hover:bg-slate-50/40' // Warna selang-seling
                                    }
                                `}
                            >
                                <td className="pl-4 pr-3 py-4 text-center">
                                    <input
                                        type="checkbox"
                                        className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-2 focus:ring-emerald-500/50"
                                        checked={selectedGuests.includes(guest.id)}
                                        onChange={() => onSelectGuest(guest.id)}
                                        aria-label={`Pilih ${guest.nama_tamu}`}
                                    />
                                </td>
                                <td className="px-4 py-4 text-sm text-center font-medium text-gray-700">{startIndex + index + 1}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-semibold text-gray-800">
                                        {guest.nama_tamu}
                                        {(guest.updatedBy || guest.updatedAt) && (
                                            <span className="ml-2 px-2 py-0.5 text-xs font-semibold text-cyan-800 bg-cyan-100 rounded-full">
                                                Edited
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-sm text-gray-500">{guest.instansi}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm text-gray-700 max-w-xs whitespace-normal">{guest.keperluan}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {formatDate(guest.tanggal)} - {guest.jam}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                    <div className="flex items-center justify-center space-x-3">
                                        <button onClick={() => onOpenEditModal(guest)} className="text-gray-400 hover:text-blue-600 transition-colors"><EditIcon className="h-5 w-5" /></button>
                                        <button onClick={() => onOpenDeleteModal(guest.id)} className="text-gray-400 hover:text-red-600 transition-colors"><DeleteIcon className="h-5 w-5" /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
