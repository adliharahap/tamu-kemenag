import { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../../../../utils/firebase';

const formatDateForInput = (date) => {
    if (!date) return '';
    return new Date(date).toISOString().split('T')[0];
};

const formatTimeForInput = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
};

const formatTimestampForDisplay = (timestamp) => {
    if (!timestamp) return 'Waktu tidak valid';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    if (isNaN(date)) return 'Waktu tidak valid';

    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
        hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta'
    }).format(date);
};

export const EditGuestModal = ({ isOpen, onClose, onSave, guestData }) => {
    const [formData, setFormData] = useState({
        nama_tamu: '',
        no_hp: '',
        instansi: '',
        keperluan: '',
        tanggal: '',
        jam: '',
    });

    const [inputUserInfo, setInputUserInfo] = useState(null);
    const [isLoadingUser, setIsLoadingUser] = useState(false);
    const [updateUserInfo, setUpdateUserInfo] = useState(null);
    const [isLoadingUpdateUser, setIsLoadingUpdateUser] = useState(false);
    const { user: currentUser } = useSelector((state) => state.auth);
    const modalRef = useRef(null);

    const fetchUserData = async (userId, setUserInfo, setIsLoading) => {
        if (!userId) {
            setUserInfo(null);
            return;
        }
        setIsLoading(true);
        try {
            const userRef = doc(db, "users", userId);
            const docSnap = await getDoc(userRef);
            if (docSnap.exists()) {
                setUserInfo(docSnap.data());
            } else {
                setUserInfo({ name: 'Pengguna tidak ditemukan', email: userId, photoURL: '' });
            }
        } catch (error) {
            console.error(`Gagal mengambil data user untuk ID ${userId}:`, error);
            setUserInfo({ name: 'Gagal memuat', email: userId, photoURL: '' });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen && guestData) {
            fetchUserData(guestData.diinput_oleh, setInputUserInfo, setIsLoadingUser);
            fetchUserData(guestData.updatedBy, setUpdateUserInfo, setIsLoadingUpdateUser);
        }
    }, [isOpen, guestData]);

    useEffect(() => {
        if (guestData) {
            const visitDate = guestData.createdAt?.toDate ? guestData.createdAt.toDate() : new Date();
            setFormData({
                nama_tamu: guestData.nama_tamu || '',
                no_hp: guestData.no_hp || '',
                instansi: guestData.instansi || '',
                keperluan: guestData.keperluan || '',
                tanggal: guestData.tanggal || formatDateForInput(visitDate),
                jam: guestData.jam || formatTimeForInput(visitDate),
            });
        }
    }, [guestData, isOpen]);

    useEffect(() => {
        const handleClickOutside = (e) => { if (modalRef.current && !modalRef.current.contains(e.target)) onClose(); };
        const handleKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            window.addEventListener('keydown', handleKeyDown);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);

    if (!isOpen || !guestData) return null;

    const isAuthorized = currentUser && currentUser.status === 'verified' && (currentUser.role === 'admin' || currentUser.role === 'owner');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        onSave({ ...guestData, ...formData });
    };

    if (!isAuthorized) {
        return <div />;
    }

    return (
        <div className="fixed inset-0 z-50 font-poppins flex items-center justify-center bg-[rgba(0,0,0,0.3)] backdrop-blur-sm overflow-y-auto pt-[500px] md:pt-16">
            <div ref={modalRef} className="w-full max-w-4xl p-8 m-4 bg-white rounded-2xl shadow-xl animate-fade-in-scale">
                <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">Edit Data Tamu</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 text-sm">
                    <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg flex items-center min-h-[76px]">
                        {isLoadingUser ? (<span>Memuat info...</span>) : (
                            <>
                                <img src={inputUserInfo?.photoURL || 'https://placehold.co/40x40/E2E8F0/4A5568?text=U'} alt="Avatar Penginput" className="w-10 h-10 rounded-full mr-3 object-cover flex-shrink-0" />
                                <div>
                                    <p className="text-gray-600">Diinput oleh:</p>
                                    <p className="font-semibold text-gray-800">{inputUserInfo?.name}</p>
                                    <p className="text-xs text-gray-500">{inputUserInfo?.email}</p>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg flex flex-col justify-center">
                        <p className="text-gray-600">Waktu Input Awal:</p>
                        <p className="font-semibold text-gray-800">{formatTimestampForDisplay(guestData.createdAt)}</p>
                    </div>

                    {guestData.updatedAt && (
                        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg md:col-span-2 flex flex-col sm:flex-row sm:items-center sm:justify-between">
                            <div className="mb-3 sm:mb-0">
                                <p className="text-blue-800">Terakhir diperbarui pada:</p>
                                <p className="font-semibold text-blue-900">{formatTimestampForDisplay(guestData.updatedAt)}</p>
                            </div>
                            <div className="border-t sm:border-t-0 sm:border-l border-blue-200 pt-3 sm:pt-0 sm:pl-4 flex items-center min-h-[42px]">
                                {isLoadingUpdateUser ? (<span>Memuat...</span>) : (
                                    <>
                                        <img src={updateUserInfo?.photoURL || 'https://placehold.co/40x40/E2E8F0/4A5568?text=U'} alt="Avatar Updater" className="w-10 h-10 rounded-full mr-3 object-cover flex-shrink-0" />
                                        <div>
                                            <p className="text-blue-800">oleh:</p>
                                            <p className="font-semibold text-blue-900">{updateUserInfo?.name}</p>
                                            <p className="text-xs text-gray-600">{updateUserInfo?.email}</p>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                        <label htmlFor="nama_tamu" className="block text-sm font-medium text-gray-700 mb-1">Nama Tamu</label>
                        <input type="text" id="nama_tamu" name="nama_tamu" value={formData.nama_tamu} onChange={handleChange} className="w-full px-3 text-black py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" placeholder="Masukkan nama lengkap..." />
                    </div>
                    <div>
                        <label htmlFor="no_hp" className="block text-sm font-medium text-gray-700 mb-1">No. HP</label>
                        <input type="tel" id="no_hp" name="no_hp" value={formData.no_hp} onChange={handleChange} className="w-full px-3 text-black py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" placeholder="Contoh: 081234567890" />
                    </div>
                    <div>
                        <label htmlFor="instansi" className="block text-sm font-medium text-gray-700 mb-1">Instansi</label>
                        <input type="text" id="instansi" name="instansi" value={formData.instansi} onChange={handleChange} className="w-full px-3 text-black py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" placeholder="Masukkan nama instansi..." />
                    </div>
                    <div>
                        <label htmlFor="tanggal" className="block text-sm font-medium text-gray-700 mb-1">Tanggal Kunjungan</label>
                        <input type="date" id="tanggal" name="tanggal" value={formData.tanggal} onChange={handleChange} className="w-full px-3 text-black py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                    <div>
                        <label htmlFor="jam" className="block text-sm font-medium text-gray-700 mb-1">Jam Kunjungan</label>
                        <input type="time" id="jam" name="jam" value={formData.jam} onChange={handleChange} className="w-full px-3 text-black py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                    <div className="md:col-span-2">
                        <label htmlFor="keperluan" className="block text-sm font-medium text-gray-700 mb-1">Keperluan</label>
                        <textarea id="keperluan" name="keperluan" value={formData.keperluan} onChange={handleChange} rows="3" className="w-full px-3 text-black py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" placeholder="Jelaskan keperluan kunjungan..." />
                    </div>
                </div>

                <div className="flex items-center justify-between w-full mt-8">
                    <div>
                        <p className="text-black font-medium text-sm">
                            Tamu ke-{guestData.indeks_harian}
                        </p>
                        <p className="text-black font-medium text-sm">
                            berkunjung pada {formatTimestampForDisplay(guestData.createdAt)}
                        </p>
                    </div>
                    <div className="flex space-x-3">
                        <button
                            onClick={onClose}
                            className="px-5 py-2.5 font-semibold text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                        >
                            Batal
                        </button>
                        <button
                            onClick={handleSave}
                            className="px-5 py-2.5 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
                        >
                            Simpan Perubahan
                        </button>
                    </div>
                </div>

            </div>
            <style jsx>{`
                .input-style {
                    @apply px-3 py-2 border text-black border-gray-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white placeholder-gray-400;
                }
                @keyframes fade-in-scale {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
                .animate-fade-in-scale { animation: fade-in-scale 0.3s ease-out forwards; }
            `}</style>
        </div>
    );
};