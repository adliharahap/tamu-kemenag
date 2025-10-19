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
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
            <div className="w-full">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Pengaturan Halaman Utama</h1>
                    <p className="text-gray-600 mt-1">Atur tampilan dan konten yang akan dilihat oleh tamu.</p>
                </header>

                <form onSubmit={handleSaveSettings} className="space-y-8">
                    {/* --- [MODIFIKASI] Bagian Pesan Sambutan --- */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Pesan Teks & Modal</h2>
                        <div className="space-y-6">
                            
                            {/* Input Kata Sambutan Dinamis */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Rangkaian Kata Sambutan (untuk animasi ketik)
                                </label>
                                <div className="space-y-3 mb-4">
                                    {(settings.welcomeMessages || []).map((msg, index) => (
                                        <div key={index} className="flex items-center gap-3 p-2 border rounded-md bg-gray-50">
                                            <p className="flex-1 text-sm text-gray-800">{msg}</p>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveWelcomeMessage(index)}
                                                className="p-2 text-red-500 hover:bg-red-100 rounded-full"
                                                aria-label="Hapus pesan"
                                            >
                                                <TrashIcon />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={newWelcomeMessage}
                                        onChange={(e) => setNewWelcomeMessage(e.target.value)}
                                        className="flex-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm text-black px-3 py-2.5"
                                        placeholder="Ketik pesan baru di sini..."
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddWelcomeMessage}
                                        className="inline-flex items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                                    >
                                        <PlusIcon />
                                        <span>Tambah</span>
                                    </button>
                                </div>
                            </div>
                            <hr/>

                            {/* Input Pesan Sukses, Link QR, dan Toggle */}
                            <div>
                                <label htmlFor="successMessage" className="block text-sm font-medium text-gray-700">Pesan di Modal Sukses</label>
                                <textarea id="successMessage" name="successMessage" rows="4" value={settings.successMessage || ''} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm text-black px-3 py-2.5" />
                            </div>
                            <div>
                                <label htmlFor="qrLink" className="block text-sm font-medium text-gray-700">Link untuk QR Code</label>
                                <input type="url" id="qrLink" name="qrLink" value={settings.qrLink || ''} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm text-black px-3 py-2.5" />
                            </div>
                            <div className="flex items-center justify-between pt-2">
                                <span className="flex-grow flex flex-col">
                                    <span className="text-sm font-medium text-gray-900">Tampilkan QR Code di Modal</span>
                                    <span className="text-sm text-gray-500">Jika nonaktif, hanya pesan sukses yang muncul.</span>
                                </span>
                                <button type="button" className={`${settings.showQRCode ? 'bg-indigo-600' : 'bg-gray-200'} relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors`} role="switch" aria-checked={settings.showQRCode} onClick={() => setSettings(prev => ({ ...prev, showQRCode: !prev.showQRCode }))}>
                                    <span className={`${settings.showQRCode ? 'translate-x-5' : 'translate-x-0'} pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition`}/>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* --- Bagian Pengaturan Wallpaper --- */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Wallpaper Latar Belakang</h2>
                        <div className="space-y-3 mb-6">
                            {(settings.wallpapers || []).map((wallpaper, index) => (
                                <div key={index} className="flex items-center gap-3 p-2 border rounded-md">
                                    <img src={wallpaper} alt={`Wallpaper ${index + 1}`} className="w-16 h-10 object-cover rounded" />
                                    <p className="flex-1 text-sm text-gray-600 truncate">{wallpaper}</p>
                                    <button type="button" onClick={() => handleRemoveWallpaper(index)} className="p-2 text-red-500 hover:bg-red-100 rounded-full"><TrashIcon /></button>
                                </div>
                            ))}
                        </div>
                        <div className="mb-4">
                            <label htmlFor="newWallpaper" className="block text-sm font-medium text-gray-700 mb-1">URL Wallpaper Baru (HTTPS)</label>
                            <div className="flex gap-2">
                                <input type="url" id="newWallpaper" value={newWallpaper} onChange={(e) => setNewWallpaper(e.target.value)} className="flex-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm text-black px-3 py-2.5" placeholder="https://images.unsplash.com/..."/>
                                <button type="button" onClick={handleAddWallpaper} className="inline-flex items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"><PlusIcon /><span>Tambah</span></button>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="wallpaperDelay" className="block text-sm font-medium text-gray-700">Jeda Perpindahan Wallpaper (detik)</label>
                            <input type="number" id="wallpaperDelay" name="wallpaperDelay" min="1" value={settings.wallpaperDelay || 1} onChange={handleInputChange} className="mt-1 block w-40 rounded-md border-gray-300 shadow-sm sm:text-sm text-black px-3 py-2.5" />
                        </div>
                    </div>

                    {/* Tombol Simpan */}
                    <div className="flex justify-end pt-4">
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                            {isSaving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default SettingsPage;
