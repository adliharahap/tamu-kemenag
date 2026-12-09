const DAY_NAMES_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const WEEKDAY_ORDER = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const toDateString = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getDayNameFromDateStr = (dateStr) => {
  if (!dateStr) return '-';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return '-';
  return DAY_NAMES_ID[parsed.getDay()];
};

const extractHour = (jamStr) => {
  if (!jamStr) return null;
  const match = String(jamStr).trim().match(/^(\d{1,2})/);
  if (!match) return null;
  const hour = Number(match[1]);
  if (Number.isNaN(hour) || hour < 0 || hour > 23) return null;
  return String(hour).padStart(2, '0');
};

const groupByNormalizedField = (items, getter, emptyLabel = 'Tidak diisi') => {
  const map = new Map();

  for (const item of items) {
    const raw = (getter(item) || '').toString().trim();
    const key = raw ? raw.toLowerCase().replace(/\s+/g, ' ') : '__empty__';
    const display = raw || emptyLabel;

    if (!map.has(key)) {
      map.set(key, { count: 0, variants: new Map() });
    }
    const entry = map.get(key);
    entry.count += 1;
    entry.variants.set(display, (entry.variants.get(display) || 0) + 1);
  }

  const total = items.length;
  return Array.from(map.values())
    .map((entry) => {
      let bestLabel = emptyLabel;
      let bestCount = -1;
      for (const [label, count] of entry.variants.entries()) {
        if (count > bestCount) {
          bestLabel = label;
          bestCount = count;
        }
      }
      return {
        name: bestLabel,
        count: entry.count,
        percent: total > 0 ? Number(((entry.count / total) * 100).toFixed(1)) : 0,
      };
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'id-ID'))
    .map((row, idx) => ({ rank: idx + 1, ...row }));
};

/**
 * Menghitung seluruh metrik analitik dan tabel distribusi dari daftar dokumen tamu Firestore.
 */
export function computeGuestReportAnalytics({
  guests = [],
  startDate = null,
  endDate = null,
  summaryTotals = null,
}) {
  const normalizedGuests = guests.map((g) => {
    let tanggal = (g.tanggal || '').toString().trim();
    if (!tanggal && g.createdAt?.toDate) {
      tanggal = toDateString(g.createdAt.toDate());
    } else if (!tanggal && typeof g.createdAt === 'string') {
      const d = new Date(g.createdAt);
      if (!Number.isNaN(d.getTime())) tanggal = toDateString(d);
    }

    const jam = (g.jam || '').toString().trim();
    return {
      id: g.id || '-',
      nama_tamu: (g.nama_tamu || '').toString().trim(),
      no_hp: (g.no_hp || '').toString().trim(),
      instansi: (g.instansi || '').toString().trim(),
      keperluan: (g.keperluan || '').toString().trim(),
      tanggal: tanggal || '-',
      jam: jam || '-',
      diinput_oleh: (g.diinput_oleh || '').toString().trim(),
      sheetSynced: Boolean(g.sheetSynced),
    };
  });

  normalizedGuests.sort((a, b) => {
    const dateCmp = a.tanggal.localeCompare(b.tanggal);
    if (dateCmp !== 0) return dateCmp;
    return a.jam.localeCompare(b.jam);
  });

  const totalGuests = normalizedGuests.length;

  // Hitung tren harian
  const dailyMap = new Map();
  for (const g of normalizedGuests) {
    if (g.tanggal && g.tanggal !== '-') {
      dailyMap.set(g.tanggal, (dailyMap.get(g.tanggal) || 0) + 1);
    }
  }

  let dailySeries = [];
  if (startDate && endDate) {
    const cursor = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);
    while (!Number.isNaN(cursor.getTime()) && cursor <= end) {
      const ds = toDateString(cursor);
      const count = dailyMap.get(ds) || 0;
      dailySeries.push({
        date: ds,
        dayName: DAY_NAMES_ID[cursor.getDay()],
        count,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
  } else {
    dailySeries = Array.from(dailyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({
        date,
        dayName: getDayNameFromDateStr(date),
        count,
      }));
  }

  let runningTotal = 0;
  dailySeries = dailySeries.map((row) => {
    runningTotal += row.count;
    return {
      ...row,
      percent: totalGuests > 0 ? Number(((row.count / totalGuests) * 100).toFixed(1)) : 0,
      cumulative: runningTotal,
    };
  });

  const activeDays = Array.from(dailyMap.values()).filter((c) => c > 0).length;
  const totalDaysInRange = dailySeries.length > 0 ? dailySeries.length : activeDays;
  const avgPerCalendarDay = totalDaysInRange > 0 ? Number((totalGuests / totalDaysInRange).toFixed(1)) : 0;
  const avgPerActiveDay = activeDays > 0 ? Number((totalGuests / activeDays).toFixed(1)) : 0;

  let peakDay = null;
  for (const row of dailySeries) {
    if (!peakDay || row.count > peakDay.count) {
      peakDay = row;
    }
  }
  if (peakDay && peakDay.count === 0) peakDay = null;

  // Distribusi hari dalam seminggu
  const weekdayMap = new Map(WEEKDAY_ORDER.map((d) => [d, 0]));
  for (const g of normalizedGuests) {
    const dayName = getDayNameFromDateStr(g.tanggal);
    if (weekdayMap.has(dayName)) {
      weekdayMap.set(dayName, weekdayMap.get(dayName) + 1);
    }
  }
  const weekdaySeries = WEEKDAY_ORDER.map((dayName) => {
    const count = weekdayMap.get(dayName) || 0;
    return {
      dayName,
      count,
      percent: totalGuests > 0 ? Number(((count / totalGuests) * 100).toFixed(1)) : 0,
    };
  });

  // Distribusi jam kunjungan (00:00 - 23:00)
  const hourCounts = Array.from({ length: 24 }, () => 0);
  for (const g of normalizedGuests) {
    const h = extractHour(g.jam);
    if (h !== null) {
      hourCounts[Number(h)] += 1;
    }
  }
  const maxHourCount = Math.max(...hourCounts);
  const hourlySeries = hourCounts.map((count, idx) => {
    const hh = String(idx).padStart(2, '0');
    let status = 'Tidak Ada Kunjungan';
    if (count > 0) {
      status = count === maxHourCount ? 'Jam Puncak' : 'Aktif';
    }
    return {
      hourLabel: `${hh}:00 - ${hh}:59`,
      shortHour: `${hh}:00`,
      count,
      percent: totalGuests > 0 ? Number(((count / totalGuests) * 100).toFixed(1)) : 0,
      status,
    };
  });

  const peakHourObj = hourlySeries.reduce(
    (best, cur) => (!best || cur.count > best.count ? cur : best),
    null
  );
  const peakHour = peakHourObj && peakHourObj.count > 0 ? peakHourObj : null;

  // Rekapitulasi Instansi & Keperluan
  const institutionSeries = groupByNormalizedField(normalizedGuests, (g) => g.instansi, 'Tidak diisi');
  const purposeSeries = groupByNormalizedField(normalizedGuests, (g) => g.keperluan, 'Tidak diisi');

  const uniqueInstitutions = institutionSeries.filter((i) => i.name !== 'Tidak diisi').length;
  const uniquePurposes = purposeSeries.filter((p) => p.name !== 'Tidak diisi').length;

  // Audit kelengkapan data
  const phoneFilledCount = normalizedGuests.filter((g) => g.no_hp.length > 0).length;
  const instansiFilledCount = normalizedGuests.filter((g) => g.instansi.length > 0).length;
  const keperluanFilledCount = normalizedGuests.filter((g) => g.keperluan.length > 0).length;
  const syncedCount = normalizedGuests.filter((g) => g.sheetSynced).length;

  const pct = (part) => (totalGuests > 0 ? Number(((part / totalGuests) * 100).toFixed(1)) : 0);

  return {
    totalGuests,
    totalDaysInRange,
    activeDays,
    avgPerCalendarDay,
    avgPerActiveDay,
    peakDay,
    peakHour,
    uniqueInstitutions,
    uniquePurposes,
    dataCompleteness: {
      phoneFilledCount,
      phonePercent: pct(phoneFilledCount),
      instansiFilledCount,
      instansiPercent: pct(instansiFilledCount),
      keperluanFilledCount,
      keperluanPercent: pct(keperluanFilledCount),
      syncedCount,
      syncedPercent: pct(syncedCount),
    },
    summaryTotals: summaryTotals || null,
    dailySeries,
    weekdaySeries,
    hourlySeries,
    institutionSeries,
    purposeSeries,
    guests: normalizedGuests,
  };
}

const escapeCsvCell = (val) => {
  if (val === null || val === undefined) return '';
  const str = String(val);
  return str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')
    ? `"${str.replace(/"/g, '""')}"`
    : str;
};

const toCsvRow = (cells) => cells.map(escapeCsvCell).join(',');

/**
 * Menghasilkan file CSV terstruktur (UTF-8 BOM) berisi ringkasan analitik, seluruh tabel distribusi, dan data tamu lengkap.
 */
export function generateGuestReportCsv(analytics, meta = {}) {
  const lines = [];
  const pushRow = (cells) => lines.push(toCsvRow(cells));
  const pushBlank = () => lines.push('');

  pushRow(['LAPORAN ANALITIK BUKU TAMU KEMENAG']);
  pushRow(['Periode Data', meta.periodLabel || '-']);
  pushRow(['Tanggal Cetak', meta.generatedAt || new Date().toLocaleString('id-ID')]);
  pushRow(['Dicetak Oleh', meta.printedBy || 'Admin']);
  pushBlank();

  pushRow(['1. RINGKASAN EKSEKUTIF']);
  pushRow(['Indikator', 'Nilai', 'Keterangan']);
  pushRow(['Total Kunjungan', analytics.totalGuests, 'Seluruh tamu pada periode terpilih']);
  pushRow(['Hari Aktif Kunjungan', analytics.activeDays, `Dari ${analytics.totalDaysInRange} hari dalam periode`]);
  pushRow(['Rata-Rata per Hari Kalender', analytics.avgPerCalendarDay, 'Total kunjungan dibagi jumlah hari periode']);
  pushRow(['Rata-Rata per Hari Aktif', analytics.avgPerActiveDay, 'Total kunjungan dibagi jumlah hari yang ada tamu']);
  pushRow([
    'Puncak Kunjungan Harian',
    analytics.peakDay ? `${analytics.peakDay.count} tamu` : '-',
    analytics.peakDay ? `${analytics.peakDay.dayName}, ${analytics.peakDay.date}` : 'Belum ada data',
  ]);
  pushRow([
    'Jam Tersibuk',
    analytics.peakHour ? `${analytics.peakHour.count} tamu (${analytics.peakHour.percent}%)` : '-',
    analytics.peakHour ? analytics.peakHour.hourLabel : 'Belum ada data',
  ]);
  pushRow(['Jumlah Instansi / Asal Unik', analytics.uniqueInstitutions, 'Tidak termasuk isian kosong']);
  pushRow(['Kelengkapan No. HP', `${analytics.dataCompleteness.phonePercent}%`, `${analytics.dataCompleteness.phoneFilledCount} dari ${analytics.totalGuests} data`]);
  pushRow(['Kelengkapan Instansi', `${analytics.dataCompleteness.instansiPercent}%`, `${analytics.dataCompleteness.instansiFilledCount} dari ${analytics.totalGuests} data`]);
  pushRow(['Kelengkapan Keperluan', `${analytics.dataCompleteness.keperluanPercent}%`, `${analytics.dataCompleteness.keperluanFilledCount} dari ${analytics.totalGuests} data`]);
  pushBlank();

  if (analytics.summaryTotals) {
    const s = analytics.summaryTotals;
    pushRow(['2. PERBANDINGAN PERIODE DASHBOARD']);
    pushRow(['Periode', 'Jumlah Saat Ini', 'Periode Pembanding', 'Perubahan']);
    pushRow(['Hari Ini vs Kemarin', s.today, s.yesterday, s.todayChange?.change || '0%']);
    pushRow(['Bulan Ini vs Bulan Lalu', s.thisMonth, s.lastMonth, s.monthChange?.change || '0%']);
    pushRow(['Tahun Ini vs Tahun Lalu', s.thisYear, s.lastYear, s.yearChange?.change || '0%']);
    pushBlank();
  }

  pushRow(['3. TREN KUNJUNGAN HARIAN']);
  pushRow(['Tanggal', 'Hari', 'Jumlah Tamu', 'Persentase (%)', 'Kumulatif']);
  for (const row of analytics.dailySeries) {
    pushRow([row.date, row.dayName, row.count, row.percent, row.cumulative]);
  }
  pushBlank();

  pushRow(['4. DISTRIBUSI HARI DALAM SEMINGGU']);
  pushRow(['Hari', 'Jumlah Tamu', 'Persentase (%)']);
  for (const row of analytics.weekdaySeries) {
    pushRow([row.dayName, row.count, row.percent]);
  }
  pushBlank();

  pushRow(['5. DISTRIBUSI JAM KUNJUNGAN']);
  pushRow(['Rentang Jam', 'Jumlah Tamu', 'Persentase (%)', 'Status']);
  for (const row of analytics.hourlySeries) {
    pushRow([row.hourLabel, row.count, row.percent, row.status]);
  }
  pushBlank();

  pushRow(['6. REKAPITULASI ASAL / INSTANSI']);
  pushRow(['Peringkat', 'Asal / Instansi', 'Jumlah Tamu', 'Persentase (%)']);
  for (const row of analytics.institutionSeries) {
    pushRow([row.rank, row.name, row.count, row.percent]);
  }
  pushBlank();

  pushRow(['7. REKAPITULASI KEPERLUAN KUNJUNGAN']);
  pushRow(['No', 'Keperluan', 'Jumlah Tamu', 'Persentase (%)']);
  for (const row of analytics.purposeSeries) {
    pushRow([row.rank, row.name, row.count, row.percent]);
  }
  pushBlank();

  pushRow(['8. DATA TAMU LENGKAP']);
  pushRow(['No', 'Tanggal', 'Jam', 'Nama Tamu', 'No. HP', 'Asal / Instansi', 'Keperluan', 'Status Sinkronisasi Sheet', 'ID Dokumen']);
  analytics.guests.forEach((g, idx) => {
    pushRow([
      idx + 1,
      g.tanggal,
      g.jam,
      g.nama_tamu,
      g.no_hp,
      g.instansi,
      g.keperluan,
      g.sheetSynced ? 'Tersinkron' : 'Belum Tersinkron',
      g.id,
    ]);
  });

  // UTF-8 BOM agar karakter Indonesia terbaca rapi saat dibuka langsung di Excel
  return '\uFEFF' + lines.join('\r\n');
}

