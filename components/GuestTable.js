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
        <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="pl-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider flex justify-center items-center">
                            <input
                                type="checkbox"
                                className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                checked={isAllSelected}
                                onChange={onSelectAll}
                                aria-label="Pilih semua tamu"
                            />
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No.</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama & Instansi Asal</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Keperluan</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waktu Kunjungan</th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {guests.map((guest, index) => (
                        <tr
                            key={guest.id}
                            className={`transition ${selectedGuests.includes(guest.id) ? 'bg-emerald-50' : 'hover:bg-gray-50'}`}
                        >
                            <td className="pl-3 py-4 text-center">
                                <input
                                    type="checkbox"
                                    className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                    checked={selectedGuests.includes(guest.id)}
                                    onChange={() => onSelectGuest(guest.id)}
                                    aria-label={`Pilih ${guest.nama_tamu}`}
                                />
                            </td>
                            <td className="px-6 py-4 text-sm text-center font-semibold text-gray-700">{startIndex + index + 1}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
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
                                <div className="text-sm text-gray-900 max-w-xs whitespace-normal">{guest.keperluan}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {formatDate(guest.tanggal)} - {guest.jam}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                <div className="flex items-center justify-center space-x-3">
                                    <button onClick={() => onOpenEditModal(guest)} className="text-gray-400 hover:text-blue-600 transition"><EditIcon className="h-5 w-5" /></button>
                                    <button onClick={() => onOpenDeleteModal(guest.id)} className="text-gray-400 hover:text-red-600 transition"><DeleteIcon className="h-5 w-5" /></button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}