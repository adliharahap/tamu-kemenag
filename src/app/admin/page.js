'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  Cell,
} from 'recharts';
import LoadingScreen from '../LoadingPage';
import { db } from '../../../utils/firebase';
import { collection, doc, getDoc, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { ArrowDownTrayIcon, CalendarIcon, ChartBarIcon, UserIcon } from './DashboardIcon';
import ExportReportModal from './components/ExportReportModal';

const GOOGLE_SHEETS_URL = 'https://docs.google.com/spreadsheets/d/1NqJUWIiun8X2NOab_rq0LqVce5ocrcjdDQE_V3Cloxk/edit?usp=sharing';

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

const processChartData = (firestoreData, type, year, month) => {
  if (!firestoreData) return [];

  switch (type) {
    case 'daily': {
      const data = firestoreData.per_jam || {};
      return Array.from({ length: 24 }, (_, i) => {
        const hour = String(i).padStart(2, '0') + ':00';
        return { label: hour, value: data[String(i).padStart(2, '0')] || 0 };
      });
    }
    case 'weekly': {
      const daysOrder = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];
      const data = firestoreData.per_hari || {};
      return daysOrder.map((day) => ({
        label: day.charAt(0).toUpperCase() + day.slice(1, 3),
        value: data[day] || 0,
      }));
    }
    case 'monthly': {
      const daysInMonth = new Date(year, month, 0).getDate();
      const data = firestoreData.per_tanggal || {};
      return Array.from({ length: daysInMonth }, (_, i) => ({
        label: String(i + 1),
        value: data[i + 1] || 0,
      }));
    }
    case 'yearly': {
      const monthsOrder = [
        'januari', 'februari', 'maret', 'april', 'mei', 'juni',
        'juli', 'agustus', 'september', 'oktober', 'november', 'desember',
      ];
      const data = firestoreData.per_bulan || {};
      return monthsOrder.map((m) => ({
        label: m.charAt(0).toUpperCase() + m.slice(1, 3),
        value: data[m] || 0,
      }));
    }
    default:
      return [];
  }
};

const processBusyHoursData = (dailyData, topN = 4) => {
  if (!dailyData || dailyData.length === 0) return [];
  const activeHours = dailyData.filter((item) => item.value > 0);
  if (activeHours.length === 0) return [];

  const total = activeHours.reduce((sum, item) => sum + item.value, 0);
  const sorted = [...activeHours].sort((a, b) => b.value - a.value).slice(0, topN);
  const colors = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD'];

  return sorted.map((item, idx) => ({
    name: item.label.slice(0, 5),
    value: item.value,
    percent: total > 0 ? Math.round((item.value / total) * 100) : 0,
    fill: colors[idx % colors.length],
  }));
};

const calculatePercentageChange = (current, previous) => {
  if (previous === 0) {
    return current > 0
      ? { change: `+${current}`, changeType: 'naik' }
      : { change: '0%', changeType: 'naik' };
  }
  const diff = ((current - previous) / previous) * 100;
  const formatted = `${diff >= 0 ? '+' : ''}${diff.toFixed(1)}%`;
  return { change: formatted, changeType: diff >= 0 ? 'naik' : 'turun' };
};

const ChartTooltip = ({ active, payload, label, prefix }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="px-3 py-2 bg-[#141416] text-white rounded-xl text-xs shadow-sm">
      <p className="text-slate-300 mb-0.5">{prefix}: {label}</p>
      <p className="font-semibold tabular-nums">{payload[0].value} tamu</p>
    </div>
  );
};

export default function DashboardPage() {
  const { user } = useSelector((state) => state.auth);
  const { guestbookCount, limit: guestLimit } = useSelector((state) => state.guestbook);

  const [isLoading, setIsLoading] = useState(true);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [activePeriod, setActivePeriod] = useState('monthly');

  const [summaryTotals, setSummaryTotals] = useState({
    today: 0,
    yesterday: 0,
    thisMonth: 0,
    lastMonth: 0,
    thisYear: 0,
    lastYear: 0,
    averageDaily: 0,
    todayChange: { change: '0%', changeType: 'naik' },
    monthChange: { change: '0%', changeType: 'naik' },
    yearChange: { change: '0%', changeType: 'naik' },
  });

  const [dailyData, setDailyData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [yearlyData, setYearlyData] = useState([]);
  const [busyHoursData, setBusyHoursData] = useState([]);
  const [recentGuests, setRecentGuests] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const now = new Date();
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        const lastMonthDate = new Date(now);
        lastMonthDate.setMonth(now.getMonth() - 1);
        const lastYearDate = new Date(now);
        lastYearDate.setFullYear(now.getFullYear() - 1);

        const time = getTimeDetails(now);
        const yesterdayTime = getTimeDetails(yesterday);
        const lastMonthTime = getTimeDetails(lastMonthDate);
        const lastYearTime = getTimeDetails(lastYearDate);

        const refs = {
          today: doc(db, 'statistik_harian', time.dateString),
          yesterday: doc(db, 'statistik_harian', yesterdayTime.dateString),
          thisMonth: doc(db, 'statistik_bulanan', `${time.year}-${time.month}`),
          lastMonth: doc(db, 'statistik_bulanan', `${lastMonthTime.year}-${lastMonthTime.month}`),
          thisYear: doc(db, 'statistik_tahunan', time.year),
          lastYear: doc(db, 'statistik_tahunan', lastYearTime.year),
          thisWeek: doc(db, 'statistik_mingguan', time.weekString),
        };

        const [
          todaySnap, yesterdaySnap, thisMonthSnap, lastMonthSnap,
          thisYearSnap, lastYearSnap, thisWeekSnap,
        ] = await Promise.all(Object.values(refs).map((ref) => getDoc(ref)));

        const totals = {
          today: todaySnap.exists() ? todaySnap.data().total_tamu : 0,
          yesterday: yesterdaySnap.exists() ? yesterdaySnap.data().total_tamu : 0,
          thisMonth: thisMonthSnap.exists() ? thisMonthSnap.data().total_tamu : 0,
          lastMonth: lastMonthSnap.exists() ? lastMonthSnap.data().total_tamu : 0,
          thisYear: thisYearSnap.exists() ? thisYearSnap.data().total_tamu : 0,
          lastYear: lastYearSnap.exists() ? lastYearSnap.data().total_tamu : 0,
        };

        const daysInMonth = new Date(parseInt(time.year), parseInt(time.month), 0).getDate();
        const averageDaily = totals.thisMonth > 0 ? Math.ceil(totals.thisMonth / daysInMonth) : 0;

        setSummaryTotals({
          ...totals,
          averageDaily,
          todayChange: calculatePercentageChange(totals.today, totals.yesterday),
          monthChange: calculatePercentageChange(totals.thisMonth, totals.lastMonth),
          yearChange: calculatePercentageChange(totals.thisYear, totals.lastYear),
        });

        const processedDaily = processChartData(todaySnap.exists() ? todaySnap.data() : null, 'daily');
        setDailyData(processedDaily);
        setWeeklyData(processChartData(thisWeekSnap.exists() ? thisWeekSnap.data() : null, 'weekly'));
        setMonthlyData(processChartData(thisMonthSnap.exists() ? thisMonthSnap.data() : null, 'monthly', parseInt(time.year), parseInt(time.month)));
        setYearlyData(processChartData(thisYearSnap.exists() ? thisYearSnap.data() : null, 'yearly'));
        setBusyHoursData(processBusyHoursData(processedDaily, 4));

        const q = query(collection(db, 'tamu'), orderBy('createdAt', 'desc'), limit(6));
        const querySnapshot = await getDocs(q);
        setRecentGuests(querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (error) {
        console.error('Gagal mengambil data dashboard:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  const firstName = (user?.name || 'Admin').split(' ')[0];
  const todayFormatted = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const periodMap = {
    daily: { label: 'Harian', prefix: 'Jam', data: dailyData },
    weekly: { label: 'Mingguan', prefix: 'Hari', data: weeklyData },
    monthly: { label: 'Bulanan', prefix: 'Tgl', data: monthlyData },
    yearly: { label: 'Tahunan', prefix: 'Bulan', data: yearlyData },
  };
  const currentChart = periodMap[activePeriod];

  const capacityPercent = guestLimit > 0 ? Math.min(100, Math.round((guestbookCount / guestLimit) * 100)) : 0;
  const dailyTargetPercent = summaryTotals.averageDaily > 0
    ? Math.min(100, Math.round((summaryTotals.today / summaryTotals.averageDaily) * 100))
    : 0;
  const peakHour = busyHoursData[0];

  const kpiCards = [
    {
      title: 'Tamu Hari Ini',
      value: summaryTotals.today,
      icon: UserIcon,
      badgeBg: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Tamu Bulan Ini',
      value: summaryTotals.thisMonth,
      icon: CalendarIcon,
      badgeBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: `Total Tahun ${new Date().getFullYear()}`,
      value: summaryTotals.thisYear,
      icon: ChartBarIcon,
      badgeBg: 'bg-orange-50 text-orange-600',
    },
    {
      title: 'Rata-Rata Harian',
      value: summaryTotals.averageDaily,
      icon: ChartBarIcon,
      badgeBg: 'bg-slate-100 text-[#141416]',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header sambutan dan kontrol periode */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141416]">
            Selamat datang, {firstName}!
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">{todayFormatted}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center bg-white p-1 rounded-full border border-slate-200/80">
            {Object.entries(periodMap).map(([key, info]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActivePeriod(key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  activePeriod === key
                    ? 'bg-[#141416] text-white'
                    : 'text-slate-600 hover:text-[#141416]'
                }`}
              >
                {info.label}
              </button>
            ))}
          </div>

          <a
            href={GOOGLE_SHEETS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200/80 text-xs font-semibold text-[#141416] hover:bg-slate-50 transition-colors"
          >
            <span>Buka Google Spreadsheet</span>
            <span aria-hidden="true">↗</span>
          </a>

          <button
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#141416] text-xs font-semibold text-white hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416] focus-visible:ring-offset-2"
          >
            <ArrowDownTrayIcon className="h-4 w-4" />
            <span>Ekspor Laporan</span>
          </button>
        </div>
      </div>

      {/* Baris 1: 4 Kartu KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white rounded-2xl p-5 border border-slate-200/70 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-sm font-medium text-slate-500">{card.title}</span>
                <span className={`h-9 w-9 rounded-xl inline-flex items-center justify-center shrink-0 ${card.badgeBg}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="text-3xl font-bold tracking-tight text-[#141416] tabular-nums">
                {card.value.toLocaleString('id-ID')}
              </p>
            </div>
          );
        })}
      </div>

      {/* Baris 2: Tren Kunjungan + Ringkasan Periode + Kapasitas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
        <div className="md:col-span-2 lg:col-span-6 bg-white rounded-2xl p-5 border border-slate-200/70">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-semibold text-[#141416]">
              Tren Kunjungan ({currentChart.label})
            </h2>
            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
              {currentChart.label}
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={currentChart.data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendBlueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<ChartTooltip prefix={currentChart.prefix} />} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fill="url(#trendBlueFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-3 bg-white rounded-2xl p-5 border border-slate-200/70 flex flex-col justify-between">
          <h2 className="text-base font-semibold text-[#141416] mb-4">Perbandingan Periode</h2>
          <div className="space-y-3">
            {[
              { label: 'Hari Ini vs Kemarin', value: summaryTotals.today, meta: summaryTotals.todayChange },
              { label: 'Bulan Ini vs Lalu', value: summaryTotals.thisMonth, meta: summaryTotals.monthChange },
              { label: 'Tahun Ini vs Lalu', value: summaryTotals.thisYear, meta: summaryTotals.yearChange },
            ].map((row) => (
              <div key={row.label} className="p-3 rounded-xl bg-[#F4F5F7]/80 flex items-center justify-between gap-2">
                <div>
                  <p className="text-lg font-bold text-[#141416] tabular-nums">
                    {row.value.toLocaleString('id-ID')}
                  </p>
                  <p className="text-xs text-slate-500">{row.label}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums ${
                    row.meta.changeType === 'naik'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {row.meta.change}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 bg-white rounded-2xl p-5 border border-slate-200/70 flex flex-col justify-between">
          <h2 className="text-base font-semibold text-[#141416] mb-4">Kapasitas & Aktivitas</h2>
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-slate-600">Kapasitas Data Tamu</span>
                <span className="font-semibold text-[#141416] tabular-nums">
                  {guestbookCount.toLocaleString('id-ID')} / {guestLimit.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="h-6 w-full rounded-full bg-[#F4F5F7] overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] flex items-center justify-end pr-2 text-[11px] font-semibold text-white tabular-nums transition-all"
                  style={{ width: `${Math.max(capacityPercent, 10)}%` }}
                >
                  {capacityPercent}%
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-slate-600">Kunjungan Hari Ini vs Rata-Rata</span>
                <span className="font-semibold text-[#141416] tabular-nums">
                  {summaryTotals.today} / {summaryTotals.averageDaily}
                </span>
              </div>
              <div className="h-6 w-full rounded-full bg-[#F4F5F7] overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#4ADE80] to-[#16A34A] flex items-center justify-end pr-2 text-[11px] font-semibold text-white tabular-nums transition-all"
                  style={{ width: `${Math.max(dailyTargetPercent, 10)}%` }}
                >
                  {dailyTargetPercent}%
                </div>
              </div>
            </div>
          </div>
          <Link
            href="/admin/bukutamu"
            className="mt-4 inline-flex items-center justify-center w-full py-2.5 rounded-xl bg-[#F4F5F7] hover:bg-slate-200/70 text-xs font-semibold text-[#141416] transition-colors"
          >
            Kelola Data Buku Tamu
          </Link>
        </div>
      </div>

      {/* Baris 3: Kunjungan Terbaru + Jam Tersibuk + Kartu Ringkasan Cepat */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200/70">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#141416]">Kunjungan Terbaru</h2>
            <Link
              href="/admin/bukutamu"
              className="text-xs font-semibold text-slate-600 hover:text-[#141416] bg-[#F4F5F7] px-3 py-1.5 rounded-full transition-colors"
            >
              Lihat semua
            </Link>
          </div>

          {recentGuests.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {recentGuests.slice(0, 5).map((guest) => (
                <div key={guest.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="h-9 w-9 rounded-full bg-slate-100 text-[#141416] text-xs font-bold flex items-center justify-center shrink-0">
                      {(guest.nama_tamu || 'T').charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#141416] truncate">{guest.nama_tamu}</p>
                      <p className="text-xs text-slate-500 truncate">{guest.instansi}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold text-[#141416] tabular-nums">{guest.jam}</p>
                    <p className="text-[11px] text-slate-500">{guest.tanggal}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-8 text-center">Belum ada data kunjungan.</p>
          )}
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-200/70">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#141416]">Jam Tersibuk Hari Ini</h2>
            <span className="text-xs text-slate-500">Top {busyHoursData.length || 0}</span>
          </div>
          {busyHoursData.length > 0 ? (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={busyHoursData} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTooltip prefix="Jam" />} />
                  <Bar dataKey="value" radius={[10, 10, 4, 4]}>
                    {busyHoursData.map((entry, idx) => (
                      <Cell key={`bar-${idx}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-sm text-slate-500 text-center">
              Belum ada kunjungan tercatat hari ini.
            </div>
          )}
        </div>

        <div className="md:col-span-2 lg:col-span-3 rounded-2xl p-5 bg-gradient-to-br from-[#FF7849] to-[#EA580C] text-white flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/20 text-xs font-medium">
              Ringkasan Hari Ini
            </span>
            <Link
              href="/admin/bukutamu"
              aria-label="Buka buku tamu"
              className="h-8 w-8 rounded-full bg-white/20 hover:bg-white/30 inline-flex items-center justify-center transition-colors"
            >
              ↗
            </Link>
          </div>

          <div className="my-4">
            <p className="text-base font-semibold leading-snug">
              {peakHour
                ? `Jam paling ramai hari ini pukul ${peakHour.name} dengan ${peakHour.value} tamu (${peakHour.percent}% dari total hari ini).`
                : `Hari ini tercatat ${summaryTotals.today} tamu. Bandingkan dengan kemarin (${summaryTotals.yesterday} tamu).`}
            </p>
          </div>

          <div className="text-xs text-white/85 flex items-center justify-between border-t border-white/20 pt-3">
            <span>Total Bulan Ini</span>
            <span className="font-bold tabular-nums">{summaryTotals.thisMonth.toLocaleString('id-ID')} tamu</span>
          </div>
        </div>
      </div>

      {isExportModalOpen && (
        <ExportReportModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          summaryTotals={summaryTotals}
          user={user}
        />
      )}
    </div>
  );
}
