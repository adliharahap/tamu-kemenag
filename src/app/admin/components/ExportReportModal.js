'use client';

import React, { useEffect, useRef, useState } from 'react';
import { collection, getDocs, orderBy, query, Timestamp, where } from 'firebase/firestore';
import { db } from '../../../../utils/firebase';
import { computeGuestReportAnalytics, generateGuestReportCsv } from '../../../utils/reportAnalytics';
import { exportGuestReportXlsx } from '../../../utils/exportXlsxReport';
import { ArrowDownTrayIcon } from '../DashboardIcon';

const toLocalDateStr = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getPresetRange = (preset) => {
  const now = new Date();
  const end = toLocalDateStr(now);

  if (preset === 'this_month') {
    const start = toLocalDateStr(new Date(now.getFullYear(), now.getMonth(), 1));
    return { startDate: start, endDate: end, label: `Bulan Ini (${start} s.d. ${end})` };
  }
  if (preset === 'last_30_days') {
    const d = new Date(now);
    d.setDate(d.getDate() - 29);
    const start = toLocalDateStr(d);
    return { startDate: start, endDate: end, label: `30 Hari Terakhir (${start} s.d. ${end})` };
  }
  if (preset === 'this_year') {
    const start = `${now.getFullYear()}-01-01`;
    return { startDate: start, endDate: end, label: `Tahun ${now.getFullYear()} (${start} s.d. ${end})` };
  }
  return { startDate: null, endDate: null, label: 'Seluruh Data Tersimpan' };
};

const triggerBrowserDownload = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export default function ExportReportModal({ isOpen, onClose, summaryTotals, user }) {
  const [preset, setPreset] = useState('this_month');
  const [customStart, setCustomStart] = useState(() => toLocalDateStr(new Date(new Date().getFullYear(), new Date().getMonth(), 1)));
  const [customEnd, setCustomEnd] = useState(() => toLocalDateStr(new Date()));
  const [format, setFormat] = useState('xlsx');

  const [status, setStatus] = useState('idle'); // idle | loading | empty | error
  const [statusMessage, setStatusMessage] = useState('');
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && status !== 'loading') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, status]);

  if (!isOpen) return null;

  const handleExport = async (e) => {
    e.preventDefault();

    let range;
    if (preset === 'custom') {
      if (!customStart || !customEnd) {
        setStatus('error');
        setStatusMessage('Pilih tanggal mulai dan tanggal selesai terlebih dahulu.');
        return;
      }
      if (customStart > customEnd) {
        setStatus('error');
        setStatusMessage('Tanggal mulai tidak boleh lebih besar dari tanggal selesai.');
        return;
      }
      range = {
        startDate: customStart,
        endDate: customEnd,
        label: `Periode ${customStart} s.d. ${customEnd}`,
      };
    } else {
      range = getPresetRange(preset);
    }

    setStatus('loading');
    setStatusMessage('Mengambil data kunjungan dari database...');

    try {
      const tamuRef = collection(db, 'tamu');
      const constraints = [];

      if (range.startDate && range.endDate) {
        const startObj = new Date(`${range.startDate}T00:00:00`);
        const endObj = new Date(`${range.endDate}T23:59:59.999`);
        constraints.push(where('createdAt', '>=', Timestamp.fromDate(startObj)));
        constraints.push(where('createdAt', '<=', Timestamp.fromDate(endObj)));
      }

      const q = query(tamuRef, ...constraints, orderBy('createdAt', 'asc'));
      const snapshot = await getDocs(q);
      const guests = snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));

      if (guests.length === 0) {
        setStatus('empty');
        setStatusMessage(`Tidak ada data tamu pada rentang "${range.label}". Silakan pilih periode lain.`);
        return;
      }

      setStatusMessage(
        format === 'xlsx'
          ? `Menghitung analitik ${guests.length.toLocaleString('id-ID')} tamu dan membuat grafik Excel...`
          : `Menyusun laporan CSV untuk ${guests.length.toLocaleString('id-ID')} tamu...`
      );

      const analytics = computeGuestReportAnalytics({
        guests,
        startDate: range.startDate,
        endDate: range.endDate,
        summaryTotals,
      });

      const meta = {
        periodLabel: range.label,
        generatedAt: new Date().toLocaleString('id-ID'),
        printedBy: user?.name || user?.email || 'Admin',
      };

      const fileDate = toLocalDateStr(new Date());
      const scopeTag = preset === 'custom' ? `${customStart}_sd_${customEnd}` : preset;

      if (format === 'xlsx') {
        const blob = await exportGuestReportXlsx(analytics, meta);
        triggerBrowserDownload(blob, `Laporan_Analitik_Tamu_${scopeTag}_${fileDate}.xlsx`);
      } else {
        const csvContent = generateGuestReportCsv(analytics, meta);
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        triggerBrowserDownload(blob, `Laporan_Analitik_Tamu_${scopeTag}_${fileDate}.csv`);
      }

      setStatus('idle');
      setStatusMessage('');
      onClose();
    } catch (err) {
      console.error('Gagal mengekspor laporan:', err);
      setStatus('error');
      setStatusMessage(`Gagal membuat laporan: ${err.message || 'Terjadi kesalahan saat memproses data.'}`);
    }
  };

  const presetOptions = [
    { id: 'this_month', label: 'Bulan Ini' },
    { id: 'last_30_days', label: '30 Hari Terakhir' },
    { id: 'this_year', label: 'Tahun Ini' },
    { id: 'all', label: 'Semua Data' },
    { id: 'custom', label: 'Rentang Kustom' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-report-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && status !== 'loading') onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200">
          <div>
            <h2 id="export-report-title" className="text-lg font-bold text-[#141416]">
              Ekspor Laporan Analitik
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Unduh ringkasan statistik, tabel distribusi, dan daftar tamu lengkap.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            disabled={status === 'loading'}
            aria-label="Tutup dialog ekspor"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-slate-600 hover:text-[#141416] hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416] disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleExport} className="p-6 space-y-5">
          {/* Pilihan Rentang Waktu */}
          <fieldset>
            <legend className="text-sm font-semibold text-[#141416] mb-2">
              1. Pilih Rentang Data
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {presetOptions.map((opt) => {
                const selected = preset === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setPreset(opt.id);
                      if (status === 'empty' || status === 'error') setStatus('idle');
                    }}
                    aria-pressed={selected}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416] focus-visible:ring-offset-1 ${
                      selected
                        ? 'bg-[#141416] text-white border-[#141416]'
                        : 'bg-white text-[#141416] border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {preset === 'custom' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <label htmlFor="export-start-date" className="block text-xs font-semibold text-[#141416] mb-1">
                    Dari Tanggal
                  </label>
                  <input
                    id="export-start-date"
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm text-[#141416] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416]"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="export-end-date" className="block text-xs font-semibold text-[#141416] mb-1">
                    Sampai Tanggal
                  </label>
                  <input
                    id="export-end-date"
                    type="date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm text-[#141416] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416]"
                    required
                  />
                </div>
              </div>
            )}
          </fieldset>

          {/* Pilihan Format Laporan */}
          <fieldset>
            <legend className="text-sm font-semibold text-[#141416] mb-2">
              2. Pilih Format File
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setFormat('xlsx')}
                aria-pressed={format === 'xlsx'}
                className={`min-h-[64px] p-3.5 rounded-xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416] focus-visible:ring-offset-1 ${
                  format === 'xlsx'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-[#141416] border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span className="block text-sm font-bold">Excel (.xlsx)</span>
                <span className={`block text-xs mt-0.5 ${format === 'xlsx' ? 'text-slate-200' : 'text-slate-600'}`}>
                  5 sheet tabel terformat dan 3 grafik visual
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFormat('csv')}
                aria-pressed={format === 'csv'}
                className={`min-h-[64px] p-3.5 rounded-xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416] focus-visible:ring-offset-1 ${
                  format === 'csv'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-[#141416] border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span className="block text-sm font-bold">CSV (.csv)</span>
                <span className={`block text-xs mt-0.5 ${format === 'csv' ? 'text-slate-200' : 'text-slate-600'}`}>
                  Tabel ringkasan dan data mentah (UTF-8)
                </span>
              </button>
            </div>
          </fieldset>

          {/* State: Loading, Empty, Error */}
          {status === 'loading' && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-100 border border-slate-300 text-sm text-[#141416]"
            >
              <span className="h-4 w-4 rounded-full border-2 border-[#141416] border-t-transparent animate-spin shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {status === 'empty' && (
            <div
              role="status"
              aria-live="polite"
              className="p-3.5 rounded-xl bg-amber-50 border border-amber-400 text-sm text-amber-950"
            >
              <p className="font-semibold">Data Tidak Ditemukan</p>
              <p className="mt-0.5 text-xs text-amber-900">{statusMessage}</p>
            </div>
          )}

          {status === 'error' && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-400 text-sm text-red-950"
            >
              <p className="font-semibold">Ekspor Gagal</p>
              <p className="mt-0.5 text-xs text-red-900">{statusMessage}</p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={status === 'loading'}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#141416] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416] disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={status === 'loading'}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#141416] text-white text-sm font-semibold hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416] focus-visible:ring-offset-2 disabled:opacity-60"
            >
              <ArrowDownTrayIcon className="h-4 w-4" />
              <span>{format === 'xlsx' ? 'Unduh Laporan Excel' : 'Unduh Laporan CSV'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
