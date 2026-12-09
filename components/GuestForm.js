import { useEffect, useState } from 'react';
import { db, auth } from '../utils/firebase';
import { doc, runTransaction, collection, serverTimestamp, increment, updateDoc } from "firebase/firestore";
import { useSelector } from 'react-redux';
import { syncGuestToSheet } from '../utils/sheetSync';

// --- Komponen Ikon untuk setiap input field ---
const UserIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>
);

const PhoneIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
  </svg>
);

const BuildingIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
  </svg>
);

const DocumentTextIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  </svg>
);

// --- Helper Function untuk Waktu ---
const getTimeDetails = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // MM
  const day = String(date.getDate()).padStart(2, '0'); // DD
  const hour = String(date.getHours()).padStart(2, '0'); // HH

  const start = new Date(date.getFullYear(), 0, 1);
  const diff = (date - start) + ((start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000);
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  const week = Math.ceil((dayOfYear + start.getDay() + 1) / 7);

  const dayOfWeek = date.toLocaleString('id-ID', { weekday: 'long' }).toLowerCase();
  const monthName = date.toLocaleString('id-ID', { month: 'long' }).toLowerCase();

  return {
    dateString: `${year}-${month}-${day}`,
    timeString: date.toTimeString().split(' ')[0],
    year,
    month,
    week,
    hour,
    dayOfMonth: date.getDate(),
    dayName: dayOfWeek,
    monthName
  };
};


const GuestForm = ({ onFormSuccess, isReachLimit, setAlertLimit }) => {
  const [formData, setFormData] = useState({
    namaTamu: '',
    noHp: '',
    instansi: '',
    keperluan: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { user} = useSelector((state) => state.auth);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'noHp') {
      const numericValue = value.replace(/[^0-9]/g, '');
      setFormData((prevData) => ({
        ...prevData,
        [name]: numericValue,
      }));
    } else {
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const form = e.target.form;
      const focusableElements = Array.from(form.elements).filter(
        el => el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'BUTTON'
      );
      const currentIndex = focusableElements.indexOf(e.target);
      const nextElement = focusableElements[currentIndex + 1];

      if (nextElement) {
        nextElement.focus();
      } else {
        form.querySelector('button[type="submit"]').click();
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!auth.currentUser) {
      window.location.href = "/login";
      return;
    }

    if (!formData.namaTamu || !formData.noHp || !formData.instansi || !formData.keperluan) {
      setErrorMessage('Semua kolom wajib diisi.');
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }

    if (!user) {
      setErrorMessage('Terjadi Error terhadap data user, melakukan reload halaman website...');
      setTimeout(() => {
        setErrorMessage('');
        window.location.reload();
      }, 3000);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    const today = new Date();
    const time = getTimeDetails(today);
    const sheetPayload = {
      tanggal: time.dateString,
      jam: time.timeString,
      nama_tamu: formData.namaTamu,
      no_hp: formData.noHp,
      instansi: formData.instansi,
      keperluan: formData.keperluan,
      diinput_oleh: user.uid,
      updatedAt: today.toISOString(),
    };

    try {
      // Definisikan semua path dokumen yang akan kita modifikasi
      const counterRef = doc(db, 'counters', time.dateString);
      const tamuCollectionRef = collection(db, 'tamu');
      const newTamuRef = doc(tamuCollectionRef);
      const harianRef = doc(db, 'statistik_harian', time.dateString);
      const mingguanRef = doc(db, 'statistik_mingguan', `${time.year}-${time.week}`);
      const bulananRef = doc(db, 'statistik_bulanan', `${time.year}-${time.month}`);
      const tahunanRef = doc(db, 'statistik_tahunan', String(time.year));

      // Jalankan semua operasi dalam satu transaksi
      await runTransaction(db, async (transaction) => {
        // 1. Baca semua dokumen yang ada
        const counterDoc = await transaction.get(counterRef);
        const harianDoc = await transaction.get(harianRef);
        const mingguanDoc = await transaction.get(mingguanRef);
        const bulananDoc = await transaction.get(bulananRef);
        const tahunanDoc = await transaction.get(tahunanRef);

        // 2. Hitung indeks_harian baru
        const newIndex = (counterDoc.exists() ? counterDoc.data().jumlah_tamu : 0) + 1;

        // 3. Simpan data tamu baru
        const newTamuData = {
          indeks_harian: newIndex,
          tanggal: time.dateString,
          jam: time.timeString,
          nama_tamu: formData.namaTamu,
          no_hp: formData.noHp,
          instansi: formData.instansi,
          keperluan: formData.keperluan,
          diinput_oleh: user.uid,
          sheetSynced: false,
          createdAt: serverTimestamp()
        };
        transaction.set(newTamuRef, newTamuData);

        // 4. Update counter
        transaction.set(counterRef, { jumlah_tamu: newIndex });

        // 5. Siapkan dan lakukan update statistik (jika dokumen ada, increment. Jika tidak, buat baru)
        // Harian
        if (harianDoc.exists()) {
          transaction.update(harianRef, {
            total_tamu: increment(1),
            [`per_jam.${time.hour}`]: increment(1)
          });
        } else {
          transaction.set(harianRef, { total_tamu: 1, per_jam: { [time.hour]: 1 }, tahun: time.year, bulan: parseInt(time.month), minggu_ke: time.week });
        }

        // Mingguan
        if (mingguanDoc.exists()) {
          transaction.update(mingguanRef, {
            total_tamu: increment(1),
            [`per_hari.${time.dayName}`]: increment(1)
          });
        } else {
          transaction.set(mingguanRef, { total_tamu: 1, per_hari: { [time.dayName]: 1 }, tahun: time.year, minggu_ke: time.week });
        }

        // Bulanan
        if (bulananDoc.exists()) {
          transaction.update(bulananRef, {
            total_tamu: increment(1),
            [`per_tanggal.${time.dayOfMonth}`]: increment(1)
          });
        } else {
          transaction.set(bulananRef, { total_tamu: 1, per_tanggal: { [time.dayOfMonth]: 1 }, tahun: time.year, bulan: parseInt(time.month) });
        }

        // Tahunan
        if (tahunanDoc.exists()) {
          transaction.update(tahunanRef, {
            total_tamu: increment(1),
            [`per_bulan.${time.monthName}`]: increment(1)
          });
        } else {
          transaction.set(tahunanRef, { total_tamu: 1, per_bulan: { [time.monthName]: 1 }, tahun: time.year });
        }
      });

      // Jika transaksi Firestore sukses, sinkronkan ke Google Spreadsheet (non-blocking)
      syncGuestToSheet({
        id: newTamuRef.id,
        ...sheetPayload,
        firebaseSynced: "SYNCED",
      }).then((synced) => {
        if (synced) {
          updateDoc(newTamuRef, { sheetSynced: true }).catch(() => {});
        }
      });

      onFormSuccess(formData.namaTamu);
      setFormData({ namaTamu: '', noHp: '', instansi: '', keperluan: '' });

    } catch (error) {
      console.error("Transaksi Firebase Gagal, mencoba fallback ke Google Spreadsheet: ", error);
      const pendingId = `PENDING_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const fallbackSaved = await syncGuestToSheet({
        id: pendingId,
        ...sheetPayload,
        firebaseSynced: "PENDING",
      });

      if (fallbackSaved) {
        onFormSuccess(formData.namaTamu);
        setFormData({ namaTamu: '', noHp: '', instansi: '', keperluan: '' });
      } else {
        setErrorMessage("Terjadi kesalahan. Data tidak tersimpan, silakan coba lagi.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const iconClass = "absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 peer-focus:text-emerald-600";
  const labelClass = "block text-sm font-medium text-slate-700 mb-1";

  return (
    <>
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden w-full max-w-md mx-auto">
        <div className="px-6 py-5 text-center bg-white border-b border-slate-200">
          <img
            src="/logo3.png"
            alt="Logo Kemenag"
            className="w-14 h-14 mx-auto"
            onError={(e) => {
              e.currentTarget.src = "https://placehold.co/80x80/10b981/ffffff?text=KEMENAG";
            }}
          />
          <h1 className="mt-3 text-2xl font-bold text-slate-800">
            Buku Tamu Digital
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kantor Kementerian Agama Kota Medan
          </p>
        </div>

        <form className="p-6 space-y-4" onSubmit={handleSubmit} noValidate autoComplete="off">
          <div>
            <label htmlFor="namaTamu" className={labelClass}>Nama Lengkap <span className="text-red-500">*</span></label>
            <div className="relative">
              <UserIcon className={iconClass} />
              <input maxLength={30} id="namaTamu" name="namaTamu" type="text" required autoComplete="off" className="peer block w-full border border-slate-300 rounded-lg p-2.5 pl-10 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition" placeholder="Masukan nama anda" value={formData.namaTamu} onChange={handleChange} onKeyDown={handleKeyDown} />
            </div>
          </div>
          <div>
            <label htmlFor="noHp" className={labelClass}>Nomor Handphone <span className="text-red-500">*</span></label>
            <div className="relative">
              <PhoneIcon className={iconClass} />
              <input maxLength={16} id="noHp" name="noHp" type="tel" inputMode="numeric" required autoComplete="off" className="peer block w-full border border-slate-300 rounded-lg p-2.5 pl-10 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition" placeholder="Contoh: 081234567890" value={formData.noHp} onChange={handleChange} onKeyDown={handleKeyDown} />
            </div>
          </div>
          <div>
            <label htmlFor="instansi" className={labelClass}>Asal / Instansi <span className="text-red-500">*</span></label>
            <div className="relative">
              <BuildingIcon className={iconClass} />
              <input maxLength={50} id="instansi" name="instansi" type="text" required autoComplete="off" className="peer block w-full border border-slate-300 rounded-lg p-2.5 pl-10 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition" placeholder="Contoh: Kementrian Agama Kota Medan" value={formData.instansi} onChange={handleChange} onKeyDown={handleKeyDown} />
            </div>
          </div>
          <div>
            <label htmlFor="keperluan" className={labelClass}>Keperluan <span className="text-red-500">*</span></label>
            <div className="relative">
              <DocumentTextIcon className={`${iconClass} top-4 -translate-y-0`} />
              <textarea maxLength={100} id="keperluan" name="keperluan" rows="3" required autoComplete="off" className="peer block w-full border border-slate-300 rounded-lg p-2.5 pl-10 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition resize-none" placeholder="Jelaskan tujuan kunjungan Anda secara singkat..." value={formData.keperluan} onChange={handleChange} onKeyDown={handleKeyDown}></textarea>
            </div>
          </div>
          <div>
            {isReachLimit ? (
              <>
                <button onClick={setAlertLimit} disabled={isSubmitting} className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-slate-600 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300 shadow-md hover:shadow-lg">
                  Data Sudah Penuh
                </button>
              </>
            ) : (
              <>
                <button type="submit" disabled={isSubmitting} className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:bg-emerald-400 disabled:cursor-not-allowed transition-all duration-300 shadow-md hover:shadow-lg">
                  {isSubmitting ? 'Mengirim...' : 'Kirim Data Kunjungan'}
                </button>
              </>
            )}
          </div>
          {!isReachLimit && errorMessage && (
            <div className="text-center p-4 text-sm text-red-800 bg-red-100 rounded-lg" role="alert">
              <span className="font-medium">Gagal!</span> {errorMessage}
            </div>
          )}
        </form>
      </div>
    </>
  );
};

export default GuestForm;
