import React from "react";

export default function FilterPanel({
    isVisible,
    onClose,
    onApply,
    startDate,
    endDate,
    onStartDateChange,
    onEndDateChange,
    month,
    year,
    onMonthChange,
    onYearChange,
}) {
    const handleDateInputChange = (value, type) => {
        onMonthChange('');
        onYearChange('');

        if (type === 'start') {
            onStartDateChange(value);
        } else {
            onEndDateChange(value);
        }
    };

    const handleSelectChange = (value, type) => {
        onStartDateChange('');
        onEndDateChange('');

        if (type === 'month') {
            onMonthChange(value);
        } else {
            onYearChange(value);
        }
    };

    return (
        <div
            id="guest-filter-panel"
            className={`absolute right-0 top-full z-30 w-[calc(100vw-2rem)] max-w-[calc(100vw-2rem)] sm:w-[42rem] ${isVisible ? 'block' : 'hidden'}`}
        >
            <section className="mt-2 rounded-2xl !bg-white border-2 border-slate-300 p-4 sm:p-5 shadow-[0_12px_28px_rgba(15,23,42,0.10)]">
                <div className="mb-5">
                    <div>
                        <h2 className="text-sm font-semibold text-[#141416]">Saring data buku tamu</h2>
                        <p className="text-xs text-slate-500 mt-1">Pilih salah satu metode filter di bawah ini.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-5">
                    <fieldset className="min-w-0">
                        <legend className="text-xs font-semibold text-slate-700">Rentang tanggal</legend>
                        <p className="text-xs text-slate-500 mt-1">Tampilkan kunjungan dari tanggal awal hingga tanggal akhir.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                            <label className="min-w-0">
                                <span className="block text-[11px] font-medium text-slate-500 mb-1.5">Dari tanggal</span>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => handleDateInputChange(e.target.value, 'start')}
                                    className="w-full min-h-[42px] px-3 bg-[#F8FAFC] border border-slate-300 rounded-xl text-sm text-[#141416] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#141416]/15 focus:border-[#141416]"
                                />
                            </label>
                            <label className="min-w-0">
                                <span className="block text-[11px] font-medium text-slate-500 mb-1.5">Sampai tanggal</span>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => handleDateInputChange(e.target.value, 'end')}
                                    className="w-full min-h-[42px] px-3 bg-[#F8FAFC] border border-slate-300 rounded-xl text-sm text-[#141416] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#141416]/15 focus:border-[#141416]"
                                />
                            </label>
                        </div>
                    </fieldset>

                    <fieldset className="min-w-0 pt-5 border-t border-slate-100">
                        <legend className="text-xs font-semibold text-slate-700">Spesifik bulan dan tahun</legend>
                        <p className="text-xs text-slate-500 mt-1">Gunakan untuk menampilkan data dalam periode bulanan.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                            <label className="min-w-0">
                                <span className="block text-[11px] font-medium text-slate-500 mb-1.5">Bulan</span>
                                <select
                                    value={month}
                                    onChange={(e) => handleSelectChange(e.target.value, 'month')}
                                    className="w-full min-h-[42px] px-3 bg-[#F8FAFC] border border-slate-300 rounded-xl text-sm text-[#141416] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#141416]/15 focus:border-[#141416]"
                                >
                                    <option value="">Pilih bulan</option>
                                    {[...Array(12)].map((_, i) => (
                                        <option key={i} value={i + 1}>
                                            {new Date(0, i).toLocaleString('id-ID', { month: 'long' })}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="min-w-0">
                                <span className="block text-[11px] font-medium text-slate-500 mb-1.5">Tahun</span>
                                <select
                                    value={year}
                                    onChange={(e) => handleSelectChange(e.target.value, 'year')}
                                    className="w-full min-h-[42px] px-3 bg-[#F8FAFC] border border-slate-300 rounded-xl text-sm text-[#141416] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#141416]/15 focus:border-[#141416]"
                                >
                                    <option value="">Pilih tahun</option>
                                    {[...Array(5)].map((_, i) => {
                                        const optionYear = new Date().getFullYear() - i;
                                        return <option key={optionYear} value={optionYear}>{optionYear}</option>;
                                    })}
                                </select>
                            </label>
                        </div>
                    </fieldset>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-5 pt-4 border-t border-slate-100">
                    <button
                        type="button"
                        onClick={onClose}
                        className="min-h-[42px] px-4 rounded-xl bg-[#F4F5F7] text-xs font-semibold text-[#141416] hover:bg-slate-200/70 transition-colors"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        onClick={onApply}
                        className="min-h-[42px] px-4 rounded-xl bg-[#141416] text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
                    >
                        Terapkan Filter
                    </button>
                </div>
            </section>
        </div>
    );
}
