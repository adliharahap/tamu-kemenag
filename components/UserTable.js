import React from "react";
import { DeleteIcon, EditIcon } from "./Icons";

export default function UserTable({ users, formatDate, handleUpdateUser, handleOpenDeleteUserModal }) {
  const verifiedUsers = users.filter((user) => user.status?.toLowerCase() === "verified");

  const getRoleBadge = (role) => {
    switch ((role || "").toLowerCase()) {
      case "owner":
        return "bg-amber-50 text-amber-700 border border-amber-200/60";
      case "admin":
        return "bg-blue-50 text-blue-700 border border-blue-200/60";
      case "pegawai":
        return "bg-emerald-50 text-emerald-700 border border-emerald-200/60";
      default:
        return "bg-slate-100 text-slate-700 border border-slate-200/60";
    }
  };

  if (verifiedUsers.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/70 p-8 text-center text-sm text-slate-500">
        Data pengguna terverifikasi tidak ditemukan.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
      {/* Tampilan kartu mobile */}
      <div className="md:hidden divide-y divide-slate-100">
        {verifiedUsers.map((user) => {
          const initial = (user.name || "U").charAt(0).toUpperCase();
          return (
            <div key={user.uid || user.id} className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="h-9 w-9 rounded-xl bg-[#F4F5F7] text-[#141416] text-xs font-bold flex items-center justify-center shrink-0">
                  {initial}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#141416] truncate">{user.name}</p>
                  <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-md ${getRoleBadge(user.role)}`}>
                      {user.role}
                    </span>
                    <span className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                      {user.status}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleUpdateUser(user)}
                  aria-label={`Edit ${user.name}`}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/60 transition-colors"
                >
                  <EditIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenDeleteUserModal(user.id)}
                  aria-label={`Hapus ${user.name}`}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50/60 transition-colors"
                >
                  <DeleteIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tampilan tabel desktop */}
      <div className="hidden md:block overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 bg-[#F8FAFC]">
              <th className="px-5 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Pengguna</th>
              <th className="px-4 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Role</th>
              <th className="px-4 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-4 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Tanggal Daftar</th>
              <th className="px-5 py-3.5 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {verifiedUsers.map((user) => {
              const initial = (user.name || "U").charAt(0).toUpperCase();
              return (
                <tr key={user.uid || user.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <span className="h-9 w-9 rounded-xl bg-[#F4F5F7] text-[#141416] text-xs font-bold flex items-center justify-center shrink-0">
                        {initial}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-[#141416]">{user.name}</div>
                        <div className="text-xs text-slate-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className={`px-2.5 py-1 inline-flex text-xs font-semibold rounded-md ${getRoleBadge(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="px-2.5 py-1 inline-flex text-xs font-semibold rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                      {user.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-500 tabular-nums">
                    {formatDate(user.registeredAt)}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleUpdateUser(user)}
                        aria-label="Edit user"
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/60 transition-colors"
                      >
                        <EditIcon className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenDeleteUserModal(user.id)}
                        aria-label="Delete user"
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
