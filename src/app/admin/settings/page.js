"use client";

import { useEffect, useState } from 'react';
import { db } from '../../../../utils/firebase'; // Pastikan path ini benar
import { doc, getDoc, setDoc } from 'firebase/firestore'; // [PERBAIKAN] Import yang benar
import LoadingScreen from '@/app/LoadingPage';

// --- Komponen Ikon Sederhana ---
const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
    </svg>
);

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
    </svg>
);

function SettingsPage() {
    // State awal, akan segera ditimpa oleh data dari Firebase
    const [settings, setSettings] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // [BARU] State untuk input dinamis
    const [newWelcomeMessage, setNewWelcomeMessage] = useState('');
    const [newWallpaper, setNewWallpaper] = useState('');

    // --- Ambil data dari Firestore saat komponen dimuat ---
    useEffect(() => {
        const fetchAndSetupSettings = async () => {
            const defaultSettings = {
                welcomeMessages: ['Kami berkomitmen untuk memberikan pelayanan yang transparan, akuntabel, dan profesional. Silakan isi buku tamu untuk merekam kunjungan Anda.', 'Integritas dan profesionalisme adalah landasan utama dalam setiap aspek layanan kami kepada masyarakat.', 'Melalui digitalisasi, kami berupaya meningkatkan efisiensi dan kemudahan akses bagi seluruh warga.'],
                successMessage: 'Untuk meningkatkan kualitas layanan kami, silakan isi survei pelayanan melalui kode QR di samping.',
                qrLink: 'https://kemenagkotamedan.com',
                showQRCode: true,
                wallpaperDelay: 10,
                wallpapers: [
                    'https://images.unsplash.com/photo-1487700160041-babef9c3cb55?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1152',
                    'https://images.unsplash.com/photo-1619252584172-a83a949b6efd?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
                ]
            };

            const settingsDocRef = doc(db, 'settings', 'globalConfig');
            
            try {
                const docSnap = await getDoc(settingsDocRef);

                if (docSnap.exists()) {
                    setSettings(docSnap.data());
                } else {
                    console.log("Dokumen pengaturan tidak ditemukan. Membuat dokumen baru dengan data default.");
                    await setDoc(settingsDocRef, defaultSettings);
                    setSettings(defaultSettings);
                }
            } catch (error) {
                console.error("Error mengambil atau membuat pengaturan:", error);
                alert("Gagal memuat pengaturan dari server.");
                setSettings(defaultSettings);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAndSetupSettings();
    }, []);

    // --- Handler untuk perubahan input standar ---
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setSettings(prev => ({ 
            ...prev, 
            [name]: type === 'checkbox' ? checked : value 
        }));
    };

    // --- [BARU] Handler untuk Welcome Messages ---
    const handleAddWelcomeMessage = () => {
        if (newWelcomeMessage.trim() !== '') {
            setSettings(prev => ({
                ...prev,
                welcomeMessages: [...(prev.welcomeMessages || []), newWelcomeMessage]
            }));
            setNewWelcomeMessage('');
        }
    };

    const handleRemoveWelcomeMessage = (indexToRemove) => {
        setSettings(prev => ({
            ...prev,
            welcomeMessages: (prev.welcomeMessages || []).filter((_, index) => index !== indexToRemove)
        }));
    };

    // --- Handler untuk Wallpapers ---
    const handleAddWallpaper = () => {
        if (newWallpaper && newWallpaper.startsWith('https://')) {
            setSettings(prev => ({
                ...prev,
                wallpapers: [...(prev.wallpapers || []), newWallpaper]
            }));
            setNewWallpaper('');
        } else {
            alert('Harap masukkan URL wallpaper yang valid (diawali dengan https://)');
        }
    };

    const handleRemoveWallpaper = (indexToRemove) => {
        setSettings(prev => ({
            ...prev,
            wallpapers: (prev.wallpapers || []).filter((_, index) => index !== indexToRemove)
        }));
    };

    // --- [MODIFIKASI] Handler untuk menyimpan semua pengaturan ke Firestore ---
    const handleSaveSettings = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        const settingsDocRef = doc(db, 'settings', 'globalConfig');
        try {
            await setDoc(settingsDocRef, settings);
            alert('Pengaturan berhasil disimpan ke server!');
        } catch (error) {
            console.error("Error menyimpan pengaturan:", error);
            alert('Gagal menyimpan pengaturan. Coba lagi.');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <LoadingScreen />
        );
    }

    return (
        <div className="space-y-5">
            <header>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141416]">
                    Pengaturan Halaman Tamu
                </h1>
                <p className="text-sm text-slate-500 mt-0.5">
                    Atur pesan sambutan, kode QR survei, dan wallpaper latar belakang.
                </p>
            </header>

            <form onSubmit={handleSaveSettings} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Pesan teks dan modal */}
                <div className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/70 space-y-5">
                    <h2 className="text-base font-semibold text-[#141416]">Pesan Teks & Modal Sukses</h2>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-2">
                            Rangkaian Kata Sambutan (animasi ketik)
                        </label>
                        <div className="space-y-2 mb-3">
                            {(settings.welcomeMessages || []).map((msg, index) => (
                                <div key={index} className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[#F4F5F7] border border-slate-200/70">
                                    <p className="flex-1 text-xs sm:text-sm text-[#141416]">{msg}</p>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveWelcomeMessage(index)}
                                        className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                                        aria-label="Hapus pesan"
                                    >
                                        <TrashIcon />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                            <input
                                type="text"
                                value={newWelcomeMessage}
                                onChange={(e) => setNewWelcomeMessage(e.target.value)}
                                className="flex-1 min-h-[44px] rounded-xl bg-[#F4F5F7] border border-slate-200 text-sm text-[#141416] px-3.5 py-2 focus:outline-none focus:bg-white focus:border-[#141416]"
                                placeholder="Ketik pesan baru di sini..."
                            />
                            <button
                                type="button"
                                onClick={handleAddWelcomeMessage}
                                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl text-white bg-[#141416] hover:bg-slate-800 transition-colors"
                            >
                                <PlusIcon />
                                <span>Tambah</span>
                            </button>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 pt-4 space-y-4">
                        <div>
                            <label htmlFor="successMessage" className="block text-xs font-semibold text-slate-600 mb-1.5">
                                Pesan di Modal Sukses
                            </label>
                            <textarea
                                id="successMessage"
                                name="successMessage"
                                rows="3"
                                value={settings.successMessage || ''}
                                onChange={handleInputChange}
                                className="block w-full rounded-xl bg-[#F4F5F7] border border-slate-200 text-sm text-[#141416] px-3.5 py-2.5 focus:outline-none focus:bg-white focus:border-[#141416]"
                            />
                        </div>

                        <div>
                            <label htmlFor="qrLink" className="block text-xs font-semibold text-slate-600 mb-1.5">
                                Link untuk QR Code
                            </label>
                            <input
                                type="url"
                                id="qrLink"
                                name="qrLink"
                                value={settings.qrLink || ''}
                                onChange={handleInputChange}
                                className="block w-full min-h-[44px] rounded-xl bg-[#F4F5F7] border border-slate-200 text-sm text-[#141416] px-3.5 py-2 focus:outline-none focus:bg-white focus:border-[#141416]"
                            />
                        </div>

                        <div className="flex items-center justify-between gap-4 pt-1">
                            <div>
                                <p className="text-sm font-medium text-[#141416]">Tampilkan QR Code di Modal</p>
                                <p className="text-xs text-slate-500">Jika nonaktif, hanya pesan sukses yang muncul.</p>
                            </div>
                            <button
                                type="button"
                                className={`${settings.showQRCode ? 'bg-emerald-600' : 'bg-slate-300'} relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors`}
                                role="switch"
                                aria-checked={settings.showQRCode}
                                onClick={() => setSettings(prev => ({ ...prev, showQRCode: !prev.showQRCode }))}
                            >
                                <span className={`${settings.showQRCode ? 'translate-x-5' : 'translate-x-0'} pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition`} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Pengaturan wallpaper dan tombol simpan */}
                <div className="lg:col-span-5 space-y-5">
                    <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/70 space-y-4">
                        <h2 className="text-base font-semibold text-[#141416]">Wallpaper Latar Belakang</h2>
                        <div className="space-y-2">
                            {(settings.wallpapers || []).map((wallpaper, index) => (
                                <div key={index} className="flex items-center gap-3 p-2 rounded-xl bg-[#F4F5F7] border border-slate-200/70">
                                    <img src={wallpaper} alt={`Wallpaper ${index + 1}`} className="w-16 h-10 object-cover rounded-lg shrink-0" />
                                    <p className="flex-1 text-xs text-slate-600 truncate">{wallpaper}</p>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveWallpaper(index)}
                                        className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                                        aria-label="Hapus wallpaper"
                                    >
                                        <TrashIcon />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div>
                            <label htmlFor="newWallpaper" className="block text-xs font-semibold text-slate-600 mb-1.5">
                                URL Wallpaper Baru (HTTPS)
                            </label>
                            <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                    type="url"
                                    id="newWallpaper"
                                    value={newWallpaper}
                                    onChange={(e) => setNewWallpaper(e.target.value)}
                                    className="flex-1 min-h-[44px] rounded-xl bg-[#F4F5F7] border border-slate-200 text-sm text-[#141416] px-3.5 py-2 focus:outline-none focus:bg-white focus:border-[#141416]"
                                    placeholder="https://images.unsplash.com/..."
                                />
                                <button
                                    type="button"
                                    onClick={handleAddWallpaper}
                                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl text-white bg-[#141416] hover:bg-slate-800 transition-colors"
                                >
                                    <PlusIcon />
                                    <span>Tambah</span>
                                </button>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="wallpaperDelay" className="block text-xs font-semibold text-slate-600 mb-1.5">
                                Jeda Perpindahan Wallpaper (detik)
                            </label>
                            <input
                                type="number"
                                id="wallpaperDelay"
                                name="wallpaperDelay"
                                min="1"
                                value={settings.wallpaperDelay || 1}
                                onChange={handleInputChange}
                                className="w-36 min-h-[44px] rounded-xl bg-[#F4F5F7] border border-slate-200 text-sm text-[#141416] px-3.5 py-2 focus:outline-none focus:bg-white focus:border-[#141416]"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSaving}
                        className="w-full min-h-[48px] px-6 py-3 bg-[#141416] text-white text-sm font-semibold rounded-full hover:bg-slate-800 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
                    >
                        {isSaving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default SettingsPage;
