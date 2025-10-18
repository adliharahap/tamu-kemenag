'use client';

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart, PieChart, Pie, Cell } from 'recharts';
import LoadingScreen from '../LoadingPage';
import { db } from '../../../utils/firebase';
import { collection, doc, getDoc, getDocs, limit, orderBy, query, where } from 'firebase/firestore';


// --- Komponen Ikon (SVG Inline agar mudah dikelola) ---
const UserIcon = (props) => <svg {...props} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" width="24" height="24" stroke="currentColor" strokeWidth={1.5}><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M8 7C9.65685 7 11 5.65685 11 4C11 2.34315 9.65685 1 8 1C6.34315 1 5 2.34315 5 4C5 5.65685 6.34315 7 8 7Z"></path> <path d="M14 12C14 10.3431 12.6569 9 11 9H5C3.34315 9 2 10.3431 2 12V15H14V12Z"></path> </g></svg>
const CalendarIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0h18M-4.5 12h2.25" />
  </svg>
);
const ChartBarIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
  </svg>
);
const ArrowDownTrayIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
  </svg>
);
const DocumentIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" >
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m.75 12l3 3m0 0l3-3m-3 3v-6m-1.5-9H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  </svg>
);
const ChartPieIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" />
  </svg>
);


// --- Komponen Kartu Statistik ---
const StatCard = ({ icon, title, value, change, changeType }) => {
    const IconComponent = icon;
    const changeColor = changeType === 'naik' ? 'text-emerald-500' : 'text-red-500';
    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-slate-200/80 hover:-translate-y-1">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500">{title}</p>
                    <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
                </div>
                <div className="bg-emerald-100/70 p-3 rounded-full">
                    <IconComponent className="h-7 w-7 text-emerald-600" />
                </div>
            </div>
            {change && (
                <div className={`text-xs flex items-center mt-3 ${changeColor}`}>
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        {changeType === 'naik' ? <path d="M7.247 4.86l-4.796 4.796a1 1 0 001.414 1.414l3.586-3.586a1 1 0 011.414 0l3.586 3.586a1 1 0 001.414-1.414L8.661 4.86a1 1 0 00-1.414 0z" clipRule="evenodd" fillRule="evenodd"/> : <path d="M12.753 15.14l4.796-4.796a1 1 0 00-1.414-1.414l-3.586 3.586a1 1 0 01-1.414 0l-3.586-3.586a1 1 0 00-1.414 1.414l4.796 4.796a1 1 0 001.414 0z" clipRule="evenodd" fillRule="evenodd"/>}
                    </svg>
                    <span>{change}</span>
                </div>
            )}
        </div>
    );
};


// --- Data Simulasi ---
const recentGuests = [
  { name: 'Adli Rahman Harahap', instansi: 'Universitas Negeri Medan', time: '09:15 WIB' },
  { name: 'Budi Santoso', instansi: 'Pemko Medan', time: '09:05 WIB' },
  { name: 'Citra Lestari', instansi: 'Pribadi', time: '08:50 WIB' },
  { name: 'Dewi Anggraini', instansi: 'PT. Telkom Indonesia', time: '08:45 WIB' },
  { name: 'Eko Prasetyo', instansi: 'Kantor Pajak Pratama', time: '08:30 WIB' },
];

// untuk label chart 
const CustomTooltip = ({ active, payload, label, labelPrefix }) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-2 bg-white/80 backdrop-blur-sm shadow-lg rounded-lg border border-slate-200">
        {/* Menggunakan labelPrefix untuk membuat label yang dinamis */}
        <p className="label font-medium text-sm text-slate-700 capitalize">
          {labelPrefix}: {`${label}`}
        </p>
        <p className="intro text-emerald-600 font-medium text-sm">
          Tamu : {`${payload[0].value}`}
        </p>
      </div>
    );
  }
  return null;
};

// --- Custom Tooltip untuk Pie Chart ---
const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-2 bg-white/80 backdrop-blur-sm shadow-lg rounded-lg border border-slate-200">
        <p className="label font-medium text-sm text-slate-700 capitalize">
          Jam: {payload[0].name}
        </p>
        <p className="intro text-emerald-600 font-medium text-sm">
          Tamu: {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

// 1. Helper untuk mendapatkan detail waktu
const getTimeDetails = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  const start = new Date(year, 0, 1);
  const diff = (date - start) + ((start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000);
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  const week = Math.ceil((dayOfYear + start.getDay() + 1) / 7);

  return {
    year: String(year),
    month,
    dateString: `${year}-${month}-${day}`,
    weekString: `${year}-${week}`,
  };
};

// 2. Helper untuk transformasi data
const processChartData = (firestoreData, type, year, month) => {
  if (!firestoreData) return [];

  switch (type) {
    case 'daily': {
      const data = firestoreData.per_jam || {};
      return Array.from({ length: 24 }, (_, i) => {
        const hour = String(i).padStart(2, '0') + ':00'; // jadi 00:00, 01:00, ...
        return { jam: hour, 'Jumlah Tamu': data[String(i).padStart(2, '0')] || 0 };
      });
    }
    case 'weekly': {
      const daysOrder = ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu'];
      const data = firestoreData.per_hari || {};
      return daysOrder.map(day => ({
        hari: day.charAt(0).toUpperCase() + day.slice(1),
        'Jumlah Tamu': data[day] || 0,
      }));
    }
    case 'monthly': {
      const daysInMonth = new Date(year, month, 0).getDate();
      const data = firestoreData.per_tanggal || {};
      return Array.from({ length: daysInMonth }, (_, i) => ({
        tanggal: i + 1,
        'Jumlah Tamu': data[i + 1] || 0,
      }));
    }
    case 'yearly': {
      const monthsOrder = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'];
      const data = firestoreData.per_bulan || {};
      return monthsOrder.map(month => ({
        bulan: month.charAt(0).toUpperCase() + month.slice(1, 3),
        'Jumlah Tamu': data[month] || 0,
      }));
    }
    default:
      return [];
  }
};

const getFormattedDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const calculatePercentageChange = (current, previous) => {
    if (previous === 0 || previous === null || previous === undefined) {
        if (current > 0) return { change: 'Baru', changeType: 'naik' };
        return { change: '-', changeType: 'naik' }; // Netral
    }
    const percentage = ((current - previous) / previous) * 100;
    if (percentage > 0) return { change: `+${percentage.toFixed(0)}%`, changeType: 'naik' };
    if (percentage < 0) return { change: `${percentage.toFixed(0)}%`, changeType: 'turun' };
    return { change: '0%', changeType: 'naik' };
};

// Fungsi untuk memproses data jam tersibuk
const processBusyHoursData = (dailyChartData, topN = 3) => {
  if (!dailyChartData || dailyChartData.length === 0) return [];

  const validHours = dailyChartData.filter(item => item['Jumlah Tamu'] > 0);
  const sortedHours = [...validHours].sort((a, b) => b['Jumlah Tamu'] - a['Jumlah Tamu']);

  const topHours = sortedHours.slice(0, topN);
  const otherHours = sortedHours.slice(topN);

  let othersTotal = 0;
  if (otherHours.length > 0) {
    othersTotal = otherHours.reduce((sum, item) => sum + item['Jumlah Tamu'], 0);
  }

  const result = topHours.map(item => ({ name: item.jam, value: item['Jumlah Tamu'] }));

  if (othersTotal > 0) {
    result.push({ name: 'Lainnya', value: othersTotal });
  }

  // Warna untuk slices donut chart
  const COLORS = ['#10b981', '#0ea5e9', '#6366f1', '#eab308', '#ef4444'];
  return result.map((item, index) => ({
    ...item,
    fill: COLORS[index % COLORS.length] // Memastikan warna berulang jika lebih dari 5 item
  }));
};


// --- Komponen Utama Dashboard ---
export default function DashboardPage() {
  //state untuk animasi
  const [isLoaded, setIsLoaded] = useState(false);

  // state untuk data
  const { user } = useSelector((state) => state.auth);
  const [isLoading, setIsLoading] = useState(true);
  const [cardData, setCardData] = useState([]);
  const [dailyData, setDailyData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [yearlyData, setYearlyData] = useState([]);
  const [busyHoursData, setBusyHoursData] = useState([]);
const [currentDate, setCurrentDate] = useState('');

      useEffect(() => {
          const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
          setCurrentDate(new Date().toLocaleDateString('id-ID', options));
      }, []);

    useEffect(() => {
        const fetchDashboardData = async () => {
            setIsLoading(true);
            try {
                // --- PENGAMBILAN DATA PERIODE SEKARANG & SEBELUMNYA ---
                const today = new Date();
                const yesterday = new Date(); yesterday.setDate(today.getDate() - 1);
                const lastMonthDate = new Date(); lastMonthDate.setMonth(today.getMonth() - 1);
                
                const time = getTimeDetails(today);
                const prevTime = {
                    daily: getFormattedDate(yesterday),
                    monthly: `${lastMonthDate.getFullYear()}-${String(lastMonthDate.getMonth() + 1).padStart(2, '0')}`,
                    yearly: String(today.getFullYear() - 1),
                };

                // Definisikan semua referensi dokumen yang dibutuhkan
                const refs = {
                    today: doc(db, 'statistik_harian', time.dateString),
                    yesterday: doc(db, 'statistik_harian', prevTime.daily),
                    thisMonth: doc(db, 'statistik_bulanan', `${time.year}-${time.month}`),
                    lastMonth: doc(db, 'statistik_bulanan', prevTime.monthly),
                    thisYear: doc(db, 'statistik_tahunan', time.year),
                    lastYear: doc(db, 'statistik_tahunan', prevTime.yearly),
                    thisWeek: doc(db, 'statistik_mingguan', time.weekString),
                };

                // Ambil semua data secara paralel
                const [
                    todaySnap, yesterdaySnap, thisMonthSnap, lastMonthSnap, 
                    thisYearSnap, lastYearSnap, thisWeekSnap
                ] = await Promise.all(Object.values(refs).map(ref => getDoc(ref)));

                // Ekstrak data total tamu dari setiap snapshot
                const totals = {
                    today: todaySnap.exists() ? todaySnap.data().total_tamu : 0,
                    yesterday: yesterdaySnap.exists() ? yesterdaySnap.data().total_tamu : 0,
                    thisMonth: thisMonthSnap.exists() ? thisMonthSnap.data().total_tamu : 0,
                    lastMonth: lastMonthSnap.exists() ? lastMonthSnap.data().total_tamu : 0,
                    thisYear: thisYearSnap.exists() ? thisYearSnap.data().total_tamu : 0,
                    lastYear: lastYearSnap.exists() ? lastYearSnap.data().total_tamu : 0,
                };

                // Hitung perubahan persentase
                const todayChange = calculatePercentageChange(totals.today, totals.yesterday);
                const monthChange = calculatePercentageChange(totals.thisMonth, totals.lastMonth);
                const yearChange = calculatePercentageChange(totals.thisYear, totals.lastYear);

                const daysInMonth = new Date(parseInt(time.year), parseInt(time.month), 0).getDate();
                const average = totals.thisMonth > 0 ? Math.ceil(totals.thisMonth / daysInMonth) : 0;

                // Set state untuk kartu-kartu statistik
                setCardData([
                    { icon: UserIcon, title: "Tamu Hari Ini", value: totals.today, change: `${todayChange.change} vs kemarin`, changeType: todayChange.changeType },
                    { icon: CalendarIcon, title: "Tamu Bulan Ini", value: totals.thisMonth, change: `${monthChange.change} vs bulan lalu`, changeType: monthChange.changeType },
                    { icon: CalendarIcon, title: "Tamu Tahun Ini", value: totals.thisYear, change: `${yearChange.change} vs tahun lalu`, changeType: yearChange.changeType },
                    { icon: ChartBarIcon, title: "Rata-Rata Harian", value: average, change: `(Bulan Ini)`, changeType: 'naik' },
                ]);

                // --- Proses dan set data untuk chart (tidak berubah) ---
                const dailyFirestore = todaySnap.exists() ? todaySnap.data() : null;
                const weeklyFirestore = thisWeekSnap.exists() ? thisWeekSnap.data() : null;
                const monthlyFirestore = thisMonthSnap.exists() ? thisMonthSnap.data() : null;
                const yearlyFirestore = thisYearSnap.exists() ? thisYearSnap.data() : null;

                const processedDailyData = processChartData(dailyFirestore, 'daily');
                setDailyData(processedDailyData);
                setWeeklyData(processChartData(weeklyFirestore, 'weekly'));
                setMonthlyData(processChartData(monthlyFirestore, 'monthly', parseInt(time.year), parseInt(time.month)));
                setYearlyData(processChartData(yearlyFirestore, 'yearly'));
                setBusyHoursData(processBusyHoursData(processedDailyData, 3));
                
            } catch (error) {
                console.error("Gagal mengambil data dashboard:", error);
            } finally {
                setIsLoading(false);
                setTimeout(() => setIsLoaded(true), 100); 
            }
        };

        fetchDashboardData();
    }, []);

  //logic animasi pertama kali dimuat
  useEffect(() => {
    // Memicu animasi setelah komponen dimuat
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const animationClass = (delay) => {
    return `transition-all duration-700 ease-out ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`;
  };

  if (isLoading) {
    return <LoadingScreen />;
  }


  return (
    <div className="font-poppins bg-slate-100 min-h-screen">
      <main className="p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Dashboard Admin</h1>
          <p className="mt-1 text-slate-500">Selamat datang kembali, {user.name}!</p>
        </div>

        {/* Kartu Statistik */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {cardData.map((card, i) => (
                        <div key={card.title} className={animationClass()} style={{ transitionDelay: `${i * 100}ms` }}>
                           <StatCard {...card} />
                        </div>
                    ))}
                </div>

        {/* Konten Utama (Chart & Tabel) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Kolom Kiri (Lebih Besar) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Kontainer Chart Utama */}
            <div
              className={`bg-white p-6 rounded-2xl shadow-lg border border-slate-200/80 ${animationClass()}`}
              style={{ transitionDelay: '500ms' }}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-800">Statistik Kunjungan Harian</h3>
                <div className="flex space-x-2">
                  <p className="px-3 py-1 text-sm bg-emerald-100 text-[#10b981] rounded-full font-semibold">{currentDate}</p>
                </div>
              </div>
              <div className="h-80 flex w-full items-center justify-center text-slate-400">
                <ResponsiveContainer width="100%" height="100%" className="focus:outline-none">
                  {/* Menggunakan data `dailyChartData` */}
                  <AreaChart data={dailyData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorDaily" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#34d399" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="jam" tick={{ fill: '#6b7280' }} fontSize={12} />
                    <YAxis tick={{ fill: '#6b7280' }} fontSize={12} />
                    <Tooltip content={<CustomTooltip labelPrefix="Jam" />} />
                    <Area
                      type="monotone"
                      dataKey="Jumlah Tamu"
                      stroke="#10b981"
                      fill="url(#colorDaily)" // Ganti ID gradient agar cocok
                      strokeWidth={2}
                      isAnimationActive={true}
                      animationDuration={1200}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div
              className={`bg-white p-6 rounded-2xl shadow-lg border border-slate-200/80 ${animationClass()}`}
              style={{ transitionDelay: '500ms' }}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-800">Statistik Kunjungan Mingguan</h3>
                <div className="flex space-x-2">
                  <p className="px-3 py-1 text-sm bg-emerald-100 text-[#14b8a6] rounded-full font-semibold">Senin - Minggu</p>
                </div>
              </div>
              <div className="h-80 flex items-center justify-center text-slate-400">
                <ResponsiveContainer width="100%" height="100%" className="focus:outline-none">
                  <AreaChart data={weeklyData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <defs>
                      <linearGradient id="weeklydaily" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    {/* --- PERUBAHAN DI SINI --- */}
                    <XAxis dataKey="hari" tick={{ fill: '#6b7280' }} fontSize={12} />
                    <YAxis tick={{ fill: '#6b7280' }} fontSize={12} />
                    <Tooltip content={<CustomTooltip labelPrefix="Hari" />} />
                    <Area
                      type="monotone"
                      dataKey="Jumlah Tamu"
                      stroke="#14b8a6"
                      fill="url(#weeklydaily)" // Ganti ID gradient agar cocok
                      strokeWidth={2}
                      isAnimationActive={true}
                      animationDuration={1200}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div
              className={`bg-white p-6 rounded-2xl shadow-lg border border-slate-200/80 ${animationClass()}`}
              style={{ transitionDelay: '500ms' }}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-800">Statistik Kunjungan Bulanan</h3>
                <div className="flex space-x-2">
                  <p className="px-3 py-1 text-sm bg-emerald-100 text-[#0ea5e9] rounded-full font-semibold">
                    01 - {new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()} {new Date().toLocaleString('id-ID', { month: 'long' })}
                  </p>
                </div>
              </div>
              <div className="h-80 flex items-center justify-center text-slate-400">
                <ResponsiveContainer width="100%" height="100%" className="focus:outline-none">
                  <AreaChart data={monthlyData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorMonthly" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="tanggal" type="number" domain={['dataMin', 'dataMax']} tick={{ fill: '#6b7280' }} fontSize={12} />
                    <YAxis tick={{ fill: '#6b7280' }} fontSize={12} />
                    <Tooltip content={<CustomTooltip labelPrefix="Tgl" />} />
                    <Area type="monotone" dataKey="Jumlah Tamu" stroke="#0ea5e9" fill="url(#colorMonthly)" strokeWidth={2} isAnimationActive={true} animationDuration={1200} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div
              className={`bg-white p-6 rounded-2xl shadow-lg border border-slate-200/80 ${animationClass()}`}
              style={{ transitionDelay: '500ms' }}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-800">Statistik Kunjungan Tahunan</h3>
                <div className="flex space-x-2">
                  <p className="px-3 py-1 text-sm bg-emerald-100 text-[#4f46e5] rounded-full font-semibold">Tahun {new Date().getFullYear()}</p>
                </div>
              </div>
              <div className="h-80 flex items-center justify-center text-slate-400">
                <ResponsiveContainer width="100%" height="100%" className="focus:outline-none">
                  {/* Menggunakan BarChart untuk perbandingan bulanan yang lebih jelas */}
                  <BarChart data={yearlyData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorYearly" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.4} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    {/* --- PERUBAHAN DI SINI --- */}
                    <XAxis dataKey="bulan" tick={{ fill: '#6b7280' }} fontSize={12} />
                    <YAxis tick={{ fill: '#6b7280' }} fontSize={12} />
                    <Tooltip
                      content={<CustomTooltip labelPrefix="Bulan" />}
                      cursor={{ fill: 'rgba(209, 213, 219, 0.3)' }}
                    />
                    <Bar
                      dataKey="Jumlah Tamu"
                      fill="url(#colorYearly)"
                      radius={[4, 4, 0, 0]}
                      isAnimationActive={true}
                      animationDuration={1400}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Kolom Kanan */}
          <div className="space-y-8">
            {/* Laporan & Aksi */}
            <div
              className={`bg-white p-6 rounded-2xl shadow-lg border border-slate-200/80 ${animationClass()}`}
              style={{ transitionDelay: '700ms' }}
            >
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Laporan & Aksi</h3>
              <div className="space-y-3">
                <button className="w-full flex items-center justify-center px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold">
                  <DocumentIcon className="w-5 h-5 mr-2" />
                  Cetak Laporan (PDF)
                </button>
                <button className="w-full flex items-center justify-center px-4 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors font-semibold">
                  <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                  Ekspor ke CSV
                </button>
              </div>
            </div>

            {/* Chart Donat */}
            <div
              className={`bg-white p-6 rounded-2xl shadow-lg border border-slate-200/80 ${animationClass()}`}
              style={{ transitionDelay: '900ms' }}
            >
              <div className="flex items-center mb-4">
                <ChartPieIcon className="w-6 h-6 mr-2 text-emerald-600" />
                <h3 className="text-xl font-semibold text-gray-800">Jam Tersibuk Hari Ini</h3>
              </div>
              <div className="h-64 flex items-center justify-center text-slate-400">
                {isLoading ? (
                  <span>Memuat data...</span>
                ) : busyHoursData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={busyHoursData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        innerRadius={50}
                        fill="#8884d8"
                        paddingAngle={2}
                        isAnimationActive={true}
                        animationDuration={1500}
                        labelLine={false}
                        label={({ name, percent }) =>
                          `Jam ${name} (${(percent * 100).toFixed(0)}%)`
                        }
                      >
                        {busyHoursData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p>Belum ada data tamu untuk jam tersibuk hari ini.</p>
                )}
              </div>
            </div>

            {/* Tabel Tamu Terakhir */}
            <RecentGuestsWidget />

          </div>
        </div>
      </main>
    </div>
  );
}

// Komponen independen untuk menampilkan 10 tamu terakhir
function RecentGuestsWidget() {
  const [recentGuests, setRecentGuests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecentGuests = async () => {
      setIsLoading(true);
      try {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0); // Set ke 00:00:00 hari ini

        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999); // Set ke 23:59:59 hari ini

        // 2. Buat query ke koleksi 'tamu' dengan filter tanggal
        const guestsRef = collection(db, "tamu");
        const q = query(
          guestsRef,
          where("createdAt", ">=", startOfToday),
          where("createdAt", "<=", endOfToday),   
          orderBy("createdAt", "desc"),          
          limit(10)                               
        );

        const querySnapshot = await getDocs(q);
        
        // 4. Ubah data dari Firestore menjadi format yang bisa ditampilkan
        const guestsList = querySnapshot.docs.map(doc => {
          const data = doc.data();
          // Ubah Firestore Timestamp menjadi objek Date, lalu format waktunya
          const entryTime = data.createdAt?.toDate().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          }) || 'N/A';
          
          return {
            id: doc.id,
            name: data.nama_tamu,
            instansi: data.instansi,
            time: `${entryTime} WIB`,
          };
        });

        setRecentGuests(guestsList);

      } catch (error) {
        console.error("Gagal mengambil data tamu terakhir:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecentGuests();
  }, []);

  const today = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const formattedDate = today.toLocaleString('id-ID', options);

  // Tampilan saat loading
  if (isLoading) {
    return (
      <div className="w-full bg-white rounded-2xl shadow-lg border border-slate-200/80 p-6">
         <div className="flex justify-between items-center pb-4 border-b border-slate-200">
            <h3 className="text-xl font-semibold text-gray-800">10 Tamu Terakhir</h3>
         </div>
         <div className="h-48 flex items-center justify-center">
            <p className="text-slate-500">Memuat data tamu...</p>
         </div>
      </div>
    );
  }

  // Tampilan jika tidak ada tamu
  if (recentGuests.length === 0) {
    return (
      <div className="w-full bg-white rounded-2xl shadow-lg border border-slate-200/80 p-6 text-center">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">10 Tamu Terakhir</h3>
        <p className="text-sm font-medium text-slate-500 mb-4">{formattedDate}</p>
        <p className="text-slate-500">Belum ada tamu yang tercatat.</p>
      </div>
    );
  }

  // Tampilan utama jika ada data
  return (
    <div className="w-full bg-white rounded-2xl shadow-lg border border-slate-200/80 overflow-hidden">
      <div className="flex justify-between items-center p-6 border-b border-slate-200">
        <h3 className="text-xl font-semibold text-gray-800">10 Tamu Terakhir</h3>
        <p className="text-sm font-medium text-slate-500">{formattedDate}</p>
      </div>

      {/* Tampilan Mobile */}
      <div className="md:hidden">
        <ul className="divide-y divide-slate-100">
          {recentGuests.map((guest) => (
            <li key={guest.id} className="p-4 hover:bg-slate-50 transition-colors duration-150">
              <p className="font-semibold text-slate-800 text-base">{guest.name}</p>
              <div className="mt-2 space-y-1 text-sm text-slate-600">
                <p>{guest.instansi}</p>
                <p>{guest.time}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Tampilan Desktop */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-slate-50">
            <tr>
              <th scope="col" className="px-6 py-4 font-medium">Nama Tamu</th>
              <th scope="col" className="px-6 py-4 font-medium">Asal / Instansi</th>
              <th scope="col" className="px-6 py-4 font-medium text-right">Waktu Masuk</th>
            </tr>
          </thead>
          <tbody>
            {recentGuests.map((guest) => (
              <tr key={guest.id} className="bg-white border-b border-slate-100 hover:bg-slate-50 transition-colors duration-150">
                <td scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                  {guest.name}
                </td>
                <td className="px-6 py-4 text-slate-600">
                  {guest.instansi}
                </td>
                <td className="px-6 py-4 text-slate-600 text-right">
                  {guest.time}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}