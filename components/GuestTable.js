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
  onOpenDeleteModal,
}) {
  const isAllSelected = guests.length > 0 && selectedGuests.length === guests.length;

  if (guests.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/70 p-10 text-center text-sm text-slate-500">
        Tidak ada data tamu yang cocok dengan pencarian atau filter saat ini.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
      {/* Tampilan kartu untuk layar mobile agar tidak terjadi horizontal scroll */}
      <div className="md:hidden divide-y divide-slate-100">
        <div className="px-4 py-3 bg-[#F8FAFC] flex items-center justify-between border-b border-slate-100">
          <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-600">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-[#141416] focus:ring-[#141416]"
              checked={isAllSelected}
              onChange={onSelectAll}
              aria-label="Pilih semua tamu"
            />
            <span>Pilih Semua ({guests.length})</span>
          </label>
        </div>

        {guests.map((guest, index) => {
          const isSelected = selectedGuests.includes(guest.id);
          const initial = (guest.nama_tamu || "T").charAt(0).toUpperCase();
          return (
            <div
              key={guest.id}
              className={`p-4 space-y-2.5 transition-colors ${isSelected ? "bg-emerald-50/50" : "bg-white"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <label className="flex items-start gap-3 min-w-0">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-[#141416] focus:ring-[#141416]"
                    checked={isSelected}
                    onChange={() => onSelectGuest(guest.id)}
                    aria-label={`Pilih ${guest.nama_tamu}`}
                  />
                  <span className="h-9 w-9 rounded-xl bg-[#F4F5F7] text-[#141416] text-xs font-bold flex items-center justify-center shrink-0">
                    {initial}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#141416] break-words">
                      <span className="text-slate-400 font-normal mr-1.5 tabular-nums">#{startIndex + index + 1}</span>
                      {guest.nama_tamu}
                      {(guest.updatedBy || guest.updatedAt) && (
                        <span className="ml-2 px-2 py-0.5 text-[10px] font-semibold text-blue-700 bg-blue-50 rounded-md">
                          Diedit
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{guest.instansi}</p>
                  </div>
                </label>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenEditModal(guest)}
                    aria-label={`Edit ${guest.nama_tamu}`}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/60 transition-colors"
                  >
                    <EditIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenDeleteModal(guest.id)}
                    aria-label={`Hapus ${guest.nama_tamu}`}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50/60 transition-colors"
                  >
                    <DeleteIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-700 bg-[#F8FAFC] border border-slate-100 rounded-xl px-3 py-2">
                {guest.keperluan}
              </p>

              <p className="text-[11px] text-slate-500 tabular-nums">
                {formatDate(guest.tanggal)} • {guest.jam}
              </p>
            </div>
          );
        })}
      </div>

      {/* Tampilan tabel untuk layar tablet dan desktop */}
      <div className="hidden md:block overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 bg-[#F8FAFC]">
              <th className="pl-5 pr-3 py-3.5 text-center w-12">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-[#141416] focus:ring-[#141416]"
                  checked={isAllSelected}
                  onChange={onSelectAll}
                  aria-label="Pilih semua tamu"
                />
              </th>
              <th className="px-3 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider w-14">No.</th>
              <th className="px-4 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Tamu & Instansi</th>
              <th className="px-4 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Keperluan</th>
              <th className="px-4 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Waktu Kunjungan</th>
              <th className="px-5 py-3.5 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {guests.map((guest, index) => {
              const isSelected = selectedGuests.includes(guest.id);
              const initial = (guest.nama_tamu || "T").charAt(0).toUpperCase();
              return (
                <tr
                  key={guest.id}
                  className={`group transition-colors ${
                    isSelected ? "bg-emerald-50/50" : "hover:bg-[#F8FAFC]"
                  }`}
                >
                  <td className="pl-5 pr-3 py-3.5 text-center">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 text-[#141416] focus:ring-[#141416]"
                      checked={isSelected}
                      onChange={() => onSelectGuest(guest.id)}
                      aria-label={`Pilih ${guest.nama_tamu}`}
                    />
                  </td>
                  <td className="px-3 py-3.5 text-xs font-medium text-slate-400 tabular-nums">
                    {startIndex + index + 1}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="h-9 w-9 rounded-xl bg-[#F4F5F7] text-[#141416] text-xs font-bold flex items-center justify-center shrink-0">
                        {initial}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#141416] flex items-center gap-2">
                          <span className="truncate">{guest.nama_tamu}</span>
                          {(guest.updatedBy || guest.updatedAt) && (
                            <span className="px-2 py-0.5 text-[10px] font-semibold text-blue-700 bg-blue-50 rounded-md shrink-0">
                              Diedit
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 truncate mt-0.5">{guest.instansi}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-sm text-slate-700 max-w-md line-clamp-2">{guest.keperluan}</p>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="text-xs font-semibold text-[#141416] tabular-nums">{formatDate(guest.tanggal)}</div>
                    <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">Pukul {guest.jam}</div>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenEditModal(guest)}
                        aria-label={`Edit ${guest.nama_tamu}`}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/60 transition-colors"
                      >
                        <EditIcon className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenDeleteModal(guest.id)}
                        aria-label={`Hapus ${guest.nama_tamu}`}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50/60 transition-colors"
                      >
                        <DeleteIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
