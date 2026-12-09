const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF141416' } };
const SUBHEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
const ZEBRA_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
const TOTAL_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };

const THIN_BORDER = {
  top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
};

const HEADER_FONT = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
const TITLE_FONT = { name: 'Calibri', size: 15, bold: true, color: { argb: 'FF141416' } };
const SECTION_FONT = { name: 'Calibri', size: 12, bold: true, color: { argb: 'FF141416' } };
const BODY_FONT = { name: 'Calibri', size: 10.5, color: { argb: 'FF1E293B' } };
const BOLD_BODY_FONT = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FF141416' } };

const whiteBackgroundPlugin = {
  id: 'whiteCanvasBackground',
  beforeDraw: (chart) => {
    const { ctx } = chart;
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, chart.width, chart.height);
    ctx.restore();
  },
};

async function renderChartToBase64(ChartClass, config, width = 900, height = 420) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const chart = new ChartClass(ctx, {
    ...config,
    options: {
      responsive: false,
      animation: false,
      devicePixelRatio: 2,
      ...config.options,
    },
    plugins: [whiteBackgroundPlugin, ...(config.plugins || [])],
  });

  chart.update('none');
  const dataUrl = chart.toBase64Image('image/png', 1.0);
  chart.destroy();
  return dataUrl.split(',')[1];
}

function styleTableHeader(row) {
  row.height = 24;
  row.eachCell((cell) => {
    cell.fill = HEADER_FILL;
    cell.font = HEADER_FONT;
    cell.border = THIN_BORDER;
    cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
  });
}

function styleTableRow(row, isEven = false, numericCols = []) {
  row.height = 20;
  row.eachCell((cell, colNumber) => {
    cell.font = BODY_FONT;
    cell.border = THIN_BORDER;
    if (isEven) cell.fill = ZEBRA_FILL;
    cell.alignment = {
      vertical: 'middle',
      horizontal: numericCols.includes(colNumber) ? 'right' : 'left',
      wrapText: true,
    };
  });
}

function styleTotalRow(row, numericCols = []) {
  row.height = 22;
  row.eachCell((cell, colNumber) => {
    cell.fill = TOTAL_FILL;
    cell.font = BOLD_BODY_FONT;
    cell.border = THIN_BORDER;
    cell.alignment = {
      vertical: 'middle',
      horizontal: numericCols.includes(colNumber) ? 'right' : 'left',
    };
  });
}

function autoFitColumns(worksheet, minWidth = 10, maxWidth = 48) {
  worksheet.columns.forEach((column) => {
    let maxLen = minWidth;
    column.eachCell({ includeEmpty: false }, (cell) => {
      const val = cell.value === null || cell.value === undefined ? '' : String(cell.value);
      // Abaikan baris judul panjang di baris 1
      if (cell.row === 1) return;
      const lines = val.split('\n');
      for (const line of lines) {
        if (line.length + 3 > maxLen) {
          maxLen = line.length + 3;
        }
      }
    });
    column.width = Math.min(Math.max(maxLen, minWidth), maxWidth);
  });
}

/**
 * Menghasilkan file Excel (.xlsx) multi-sheet berisi tabel analitik lengkap, grafik visual, dan data tamu.
 */
export async function exportGuestReportXlsx(analytics, meta = {}) {
  const [{ default: ExcelJS }, { Chart, registerables }] = await Promise.all([
    import('exceljs'),
    import('chart.js'),
  ]);
  Chart.register(...registerables);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = meta.printedBy || 'Admin Buku Tamu Kemenag';
  workbook.created = new Date();

  // 1. Render 3 grafik ke PNG base64
  const dailyLabels = analytics.dailySeries.map((d) => d.date.slice(5));
  const dailyValues = analytics.dailySeries.map((d) => d.count);

  const dailyChartBase64 = dailyLabels.length > 0
    ? await renderChartToBase64(Chart, {
        type: 'line',
        data: {
          labels: dailyLabels,
          datasets: [{
            label: 'Jumlah Tamu',
            data: dailyValues,
            borderColor: '#2563EB',
            backgroundColor: 'rgba(37, 99, 235, 0.14)',
            borderWidth: 2.5,
            fill: true,
            tension: 0.25,
            pointRadius: dailyLabels.length > 35 ? 1.5 : 3,
          }],
        },
        options: {
          plugins: {
            title: { display: true, text: 'Tren Kunjungan Harian', font: { size: 15, weight: 'bold' }, color: '#141416' },
            legend: { display: false },
          },
          scales: {
            y: { beginAtZero: true, ticks: { precision: 0, color: '#334155' }, grid: { color: '#E2E8F0' } },
            x: { ticks: { color: '#334155', maxRotation: 45 }, grid: { display: false } },
          },
        },
      })
    : null;

  const hourlyChartBase64 = await renderChartToBase64(Chart, {
    type: 'bar',
    data: {
      labels: analytics.hourlySeries.map((h) => h.shortHour),
      datasets: [{
        label: 'Jumlah Tamu',
        data: analytics.hourlySeries.map((h) => h.count),
        backgroundColor: analytics.hourlySeries.map((h) =>
          h.status === 'Jam Puncak' ? '#1D4ED8' : '#60A5FA'
        ),
        borderRadius: 4,
      }],
    },
    options: {
      plugins: {
        title: { display: true, text: 'Distribusi Jam Kunjungan (24 Jam)', font: { size: 15, weight: 'bold' }, color: '#141416' },
        legend: { display: false },
      },
      scales: {
        y: { beginAtZero: true, ticks: { precision: 0, color: '#334155' }, grid: { color: '#E2E8F0' } },
        x: { ticks: { color: '#334155' }, grid: { display: false } },
      },
    },
  });

  const topInstitutions = analytics.institutionSeries.slice(0, 10);
  const institutionChartBase64 = topInstitutions.length > 0
    ? await renderChartToBase64(Chart, {
        type: 'bar',
        data: {
          labels: topInstitutions.map((i) => (i.name.length > 28 ? `${i.name.slice(0, 26)}...` : i.name)),
          datasets: [{
            label: 'Jumlah Tamu',
            data: topInstitutions.map((i) => i.count),
            backgroundColor: '#0F766E',
            borderRadius: 4,
          }],
        },
        options: {
          indexAxis: 'y',
          plugins: {
            title: { display: true, text: 'Top 10 Asal / Instansi Tamu', font: { size: 15, weight: 'bold' }, color: '#141416' },
            legend: { display: false },
          },
          scales: {
            x: { beginAtZero: true, ticks: { precision: 0, color: '#334155' }, grid: { color: '#E2E8F0' } },
            y: { ticks: { color: '#1E293B' }, grid: { display: false } },
          },
        },
      }, 900, 460)
    : null;

  // =========================================================================
  // SHEET 1: Ringkasan & Grafik
  // =========================================================================
  const summarySheet = workbook.addWorksheet('Ringkasan & Grafik');
  summarySheet.views = [{ showGridLines: true }];

  summarySheet.getCell('A1').value = 'LAPORAN ANALITIK BUKU TAMU KEMENAG';
  summarySheet.getCell('A1').font = TITLE_FONT;
  summarySheet.getRow(1).height = 28;

  const metaRows = [
    ['Periode Laporan', meta.periodLabel || '-'],
    ['Tanggal Cetak', meta.generatedAt || new Date().toLocaleString('id-ID')],
    ['Dicetak Oleh', meta.printedBy || 'Admin'],
  ];
  metaRows.forEach(([k, v], idx) => {
    const r = summarySheet.getRow(2 + idx);
    r.getCell(1).value = k;
    r.getCell(1).font = BOLD_BODY_FONT;
    r.getCell(2).value = v;
    r.getCell(2).font = BODY_FONT;
  });

  // Tabel Ringkasan Eksekutif
  let rowIdx = 6;
  summarySheet.getCell(rowIdx, 1).value = '1. Ringkasan Eksekutif';
  summarySheet.getCell(rowIdx, 1).font = SECTION_FONT;
  rowIdx += 1;

  const kpiHeader = summarySheet.getRow(rowIdx);
  kpiHeader.values = ['Indikator Kinerja', 'Nilai', 'Keterangan'];
  styleTableHeader(kpiHeader);
  rowIdx += 1;

  const kpiRows = [
    ['Total Kunjungan', analytics.totalGuests, 'Seluruh tamu pada periode terpilih'],
    ['Hari Aktif Kunjungan', analytics.activeDays, `Dari ${analytics.totalDaysInRange} hari kalender dalam periode`],
    ['Rata-Rata per Hari Kalender', analytics.avgPerCalendarDay, 'Total kunjungan dibagi jumlah hari periode'],
    ['Rata-Rata per Hari Aktif', analytics.avgPerActiveDay, 'Total kunjungan dibagi hari yang memiliki kunjungan'],
    [
      'Puncak Kunjungan Harian',
      analytics.peakDay ? `${analytics.peakDay.count} tamu` : '-',
      analytics.peakDay ? `${analytics.peakDay.dayName}, ${analytics.peakDay.date}` : 'Belum ada data',
    ],
    [
      'Jam Tersibuk',
      analytics.peakHour ? `${analytics.peakHour.count} tamu (${analytics.peakHour.percent}%)` : '-',
      analytics.peakHour ? analytics.peakHour.hourLabel : 'Belum ada data',
    ],
    ['Jumlah Asal / Instansi Unik', analytics.uniqueInstitutions, 'Tidak termasuk isian kosong'],
    ['Jumlah Jenis Keperluan Unik', analytics.uniquePurposes, 'Tidak termasuk isian kosong'],
    ['Kelengkapan No. HP', `${analytics.dataCompleteness.phonePercent}%`, `${analytics.dataCompleteness.phoneFilledCount} dari ${analytics.totalGuests} data`],
    ['Kelengkapan Asal / Instansi', `${analytics.dataCompleteness.instansiPercent}%`, `${analytics.dataCompleteness.instansiFilledCount} dari ${analytics.totalGuests} data`],
    ['Kelengkapan Keperluan', `${analytics.dataCompleteness.keperluanPercent}%`, `${analytics.dataCompleteness.keperluanFilledCount} dari ${analytics.totalGuests} data`],
  ];

  kpiRows.forEach((vals, idx) => {
    const r = summarySheet.getRow(rowIdx);
    r.values = vals;
    styleTableRow(r, idx % 2 === 1, typeof vals[1] === 'number' ? [2] : []);
    if (typeof vals[1] === 'number') r.getCell(2).numFmt = '#,##0.##';
    rowIdx += 1;
  });

  // Tabel Perbandingan Periode
  if (analytics.summaryTotals) {
    const s = analytics.summaryTotals;
    rowIdx += 1;
    summarySheet.getCell(rowIdx, 1).value = '2. Perbandingan Periode Dashboard';
    summarySheet.getCell(rowIdx, 1).font = SECTION_FONT;
    rowIdx += 1;

    const cmpHeader = summarySheet.getRow(rowIdx);
    cmpHeader.values = ['Periode', 'Periode Berjalan', 'Periode Pembanding', 'Perubahan'];
    styleTableHeader(cmpHeader);
    rowIdx += 1;

    const cmpRows = [
      ['Hari Ini vs Kemarin', s.today, s.yesterday, s.todayChange?.change || '0%'],
      ['Bulan Ini vs Bulan Lalu', s.thisMonth, s.lastMonth, s.monthChange?.change || '0%'],
      ['Tahun Ini vs Tahun Lalu', s.thisYear, s.lastYear, s.yearChange?.change || '0%'],
    ];

    cmpRows.forEach((vals, idx) => {
      const r = summarySheet.getRow(rowIdx);
      r.values = vals;
      styleTableRow(r, idx % 2 === 1, [2, 3, 4]);
      r.getCell(2).numFmt = '#,##0';
      r.getCell(3).numFmt = '#,##0';
      rowIdx += 1;
    });
  }

  // Sematkan grafik visual di Sheet Ringkasan & Grafik (kolom E ke kanan, dan di bawahnya)
  if (dailyChartBase64) {
    const imgId = workbook.addImage({ base64: dailyChartBase64, extension: 'png' });
    summarySheet.addImage(imgId, {
      tl: { col: 5, row: 1 },
      ext: { width: 580, height: 270 },
    });
  }
  if (hourlyChartBase64) {
    const imgId = workbook.addImage({ base64: hourlyChartBase64, extension: 'png' });
    summarySheet.addImage(imgId, {
      tl: { col: 5, row: 16 },
      ext: { width: 580, height: 270 },
    });
  }
  if (institutionChartBase64) {
    const imgId = workbook.addImage({ base64: institutionChartBase64, extension: 'png' });
    summarySheet.addImage(imgId, {
      tl: { col: 0, row: rowIdx + 2 },
      ext: { width: 580, height: 295 },
    });
  }

  summarySheet.getColumn(1).width = 30;
  summarySheet.getColumn(2).width = 22;
  summarySheet.getColumn(3).width = 42;
  summarySheet.getColumn(4).width = 16;
  summarySheet.getColumn(5).width = 4;

  // =========================================================================
  // SHEET 2: Tren Harian & Mingguan
  // =========================================================================
  const dailySheet = workbook.addWorksheet('Tren Harian & Mingguan');
  dailySheet.getCell('A1').value = 'TREN KUNJUNGAN HARIAN & DISTRIBUSI HARI';
  dailySheet.getCell('A1').font = TITLE_FONT;
  dailySheet.getRow(1).height = 26;

  dailySheet.getCell('A3').value = 'Tren Kunjungan per Tanggal';
  dailySheet.getCell('A3').font = SECTION_FONT;

  const dailyHeader = dailySheet.getRow(4);
  dailyHeader.values = ['Tanggal', 'Hari', 'Jumlah Tamu', 'Persentase (%)', 'Kumulatif'];
  styleTableHeader(dailyHeader);

  let dRow = 5;
  analytics.dailySeries.forEach((item, idx) => {
    const r = dailySheet.getRow(dRow);
    r.values = [item.date, item.dayName, item.count, item.percent / 100, item.cumulative];
    styleTableRow(r, idx % 2 === 1, [3, 4, 5]);
    r.getCell(3).numFmt = '#,##0';
    r.getCell(4).numFmt = '0.0%';
    r.getCell(5).numFmt = '#,##0';
    dRow += 1;
  });

  const dailyTotalRow = dailySheet.getRow(dRow);
  dailyTotalRow.values = ['Total', '', analytics.totalGuests, 1, analytics.totalGuests];
  styleTotalRow(dailyTotalRow, [3, 4, 5]);
  dailyTotalRow.getCell(3).numFmt = '#,##0';
  dailyTotalRow.getCell(4).numFmt = '0.0%';
  dailyTotalRow.getCell(5).numFmt = '#,##0';

  // Distribusi Hari dalam Seminggu di kolom G-I
  dailySheet.getCell('G3').value = 'Distribusi Hari dalam Seminggu';
  dailySheet.getCell('G3').font = SECTION_FONT;
  const wkHeader = dailySheet.getRow(4);
  wkHeader.getCell(7).value = 'Hari';
  wkHeader.getCell(8).value = 'Jumlah Tamu';
  wkHeader.getCell(9).value = 'Persentase (%)';
  [7, 8, 9].forEach((c) => {
    const cell = wkHeader.getCell(c);
    cell.fill = HEADER_FILL;
    cell.font = HEADER_FONT;
    cell.border = THIN_BORDER;
    cell.alignment = { vertical: 'middle', horizontal: c === 7 ? 'left' : 'right' };
  });

  analytics.weekdaySeries.forEach((item, idx) => {
    const r = dailySheet.getRow(5 + idx);
    r.getCell(7).value = item.dayName;
    r.getCell(8).value = item.count;
    r.getCell(9).value = item.percent / 100;
    [7, 8, 9].forEach((c) => {
      const cell = r.getCell(c);
      cell.font = BODY_FONT;
      cell.border = THIN_BORDER;
      if (idx % 2 === 1) cell.fill = ZEBRA_FILL;
      cell.alignment = { vertical: 'middle', horizontal: c === 7 ? 'left' : 'right' };
    });
    r.getCell(8).numFmt = '#,##0';
    r.getCell(9).numFmt = '0.0%';
  });

  const wkTotalRow = dailySheet.getRow(5 + analytics.weekdaySeries.length);
  wkTotalRow.getCell(7).value = 'Total';
  wkTotalRow.getCell(8).value = analytics.totalGuests;
  wkTotalRow.getCell(9).value = 1;
  [7, 8, 9].forEach((c) => {
    const cell = wkTotalRow.getCell(c);
    cell.fill = TOTAL_FILL;
    cell.font = BOLD_BODY_FONT;
    cell.border = THIN_BORDER;
    cell.alignment = { vertical: 'middle', horizontal: c === 7 ? 'left' : 'right' };
  });
  wkTotalRow.getCell(8).numFmt = '#,##0';
  wkTotalRow.getCell(9).numFmt = '0.0%';

  autoFitColumns(dailySheet, 12, 24);
  dailySheet.getColumn(6).width = 4;

  // =========================================================================
  // SHEET 3: Distribusi Jam
  // =========================================================================
  const hourSheet = workbook.addWorksheet('Distribusi Jam');
  hourSheet.getCell('A1').value = 'DISTRIBUSI JAM KUNJUNGAN (24 JAM)';
  hourSheet.getCell('A1').font = TITLE_FONT;
  hourSheet.getRow(1).height = 26;

  const hHeader = hourSheet.getRow(3);
  hHeader.values = ['Rentang Jam', 'Jumlah Tamu', 'Persentase (%)', 'Status'];
  styleTableHeader(hHeader);

  let hRow = 4;
  analytics.hourlySeries.forEach((item, idx) => {
    const r = hourSheet.getRow(hRow);
    r.values = [item.hourLabel, item.count, item.percent / 100, item.status];
    styleTableRow(r, idx % 2 === 1, [2, 3]);
    r.getCell(2).numFmt = '#,##0';
    r.getCell(3).numFmt = '0.0%';
    if (item.status === 'Jam Puncak') {
      r.getCell(4).font = BOLD_BODY_FONT;
    }
    hRow += 1;
  });

  const hTotal = hourSheet.getRow(hRow);
  hTotal.values = ['Total', analytics.totalGuests, 1, ''];
  styleTotalRow(hTotal, [2, 3]);
  hTotal.getCell(2).numFmt = '#,##0';
  hTotal.getCell(3).numFmt = '0.0%';

  if (hourlyChartBase64) {
    const imgId = workbook.addImage({ base64: hourlyChartBase64, extension: 'png' });
    hourSheet.addImage(imgId, {
      tl: { col: 5, row: 2 },
      ext: { width: 600, height: 280 },
    });
  }

  autoFitColumns(hourSheet, 14, 28);
  hourSheet.getColumn(5).width = 4;

  // =========================================================================
  // SHEET 4: Instansi & Keperluan
  // =========================================================================
  const catSheet = workbook.addWorksheet('Instansi & Keperluan');
  catSheet.getCell('A1').value = 'REKAPITULASI ASAL / INSTANSI & KEPERLUAN KUNJUNGAN';
  catSheet.getCell('A1').font = TITLE_FONT;
  catSheet.getRow(1).height = 26;

  catSheet.getCell('A3').value = 'Rekapitulasi Asal / Instansi';
  catSheet.getCell('A3').font = SECTION_FONT;
  const instHeader = catSheet.getRow(4);
  instHeader.values = ['Peringkat', 'Asal / Instansi', 'Jumlah Tamu', 'Persentase (%)'];
  styleTableHeader(instHeader);

  let iRow = 5;
  analytics.institutionSeries.forEach((item, idx) => {
    const r = catSheet.getRow(iRow);
    r.values = [item.rank, item.name, item.count, item.percent / 100];
    styleTableRow(r, idx % 2 === 1, [1, 3, 4]);
    r.getCell(3).numFmt = '#,##0';
    r.getCell(4).numFmt = '0.0%';
    iRow += 1;
  });
  const instTotal = catSheet.getRow(iRow);
  instTotal.values = ['', 'Total', analytics.totalGuests, 1];
  styleTotalRow(instTotal, [3, 4]);
  instTotal.getCell(3).numFmt = '#,##0';
  instTotal.getCell(4).numFmt = '0.0%';

  // Keperluan di kolom F-I
  catSheet.getCell('F3').value = 'Rekapitulasi Keperluan Kunjungan';
  catSheet.getCell('F3').font = SECTION_FONT;
  const purpHeader = catSheet.getRow(4);
  ['No', 'Keperluan', 'Jumlah Tamu', 'Persentase (%)'].forEach((label, idx) => {
    const cell = purpHeader.getCell(6 + idx);
    cell.value = label;
    cell.fill = HEADER_FILL;
    cell.font = HEADER_FONT;
    cell.border = THIN_BORDER;
    cell.alignment = { vertical: 'middle', horizontal: idx === 1 ? 'left' : 'right' };
  });

  analytics.purposeSeries.forEach((item, idx) => {
    const r = catSheet.getRow(5 + idx);
    r.getCell(6).value = item.rank;
    r.getCell(7).value = item.name;
    r.getCell(8).value = item.count;
    r.getCell(9).value = item.percent / 100;
    [6, 7, 8, 9].forEach((c) => {
      const cell = r.getCell(c);
      cell.font = BODY_FONT;
      cell.border = THIN_BORDER;
      if (idx % 2 === 1) cell.fill = ZEBRA_FILL;
      cell.alignment = { vertical: 'middle', horizontal: c === 7 ? 'left' : 'right', wrapText: true };
    });
    r.getCell(8).numFmt = '#,##0';
    r.getCell(9).numFmt = '0.0%';
  });

  const purpTotalRow = catSheet.getRow(5 + analytics.purposeSeries.length);
  purpTotalRow.getCell(6).value = '';
  purpTotalRow.getCell(7).value = 'Total';
  purpTotalRow.getCell(8).value = analytics.totalGuests;
  purpTotalRow.getCell(9).value = 1;
  [6, 7, 8, 9].forEach((c) => {
    const cell = purpTotalRow.getCell(c);
    cell.fill = TOTAL_FILL;
    cell.font = BOLD_BODY_FONT;
    cell.border = THIN_BORDER;
    cell.alignment = { vertical: 'middle', horizontal: c === 7 ? 'left' : 'right' };
  });
  purpTotalRow.getCell(8).numFmt = '#,##0';
  purpTotalRow.getCell(9).numFmt = '0.0%';

  autoFitColumns(catSheet, 12, 42);
  catSheet.getColumn(5).width = 4;

  // =========================================================================
  // SHEET 5: Data Tamu Lengkap
  // =========================================================================
  const dataSheet = workbook.addWorksheet('Data Tamu Lengkap');
  dataSheet.views = [{ state: 'frozen', ySplit: 4 }];

  dataSheet.getCell('A1').value = 'DAFTAR LENGKAP DATA TAMU';
  dataSheet.getCell('A1').font = TITLE_FONT;
  dataSheet.getRow(1).height = 26;

  dataSheet.getCell('A2').value = `Periode: ${meta.periodLabel || '-'} | Total: ${analytics.totalGuests.toLocaleString('id-ID')} tamu`;
  dataSheet.getCell('A2').font = BODY_FONT;

  const guestHeader = dataSheet.getRow(4);
  guestHeader.values = [
    'No',
    'Tanggal',
    'Jam',
    'Nama Tamu',
    'No. HP',
    'Asal / Instansi',
    'Keperluan',
    'Status Sinkronisasi Sheet',
    'ID Dokumen',
  ];
  styleTableHeader(guestHeader);

  dataSheet.autoFilter = {
    from: { row: 4, column: 1 },
    to: { row: 4 + analytics.guests.length, column: 9 },
  };

  analytics.guests.forEach((g, idx) => {
    const r = dataSheet.getRow(5 + idx);
    r.values = [
      idx + 1,
      g.tanggal,
      g.jam,
      g.nama_tamu || '-',
      g.no_hp || '-',
      g.instansi || '-',
      g.keperluan || '-',
      g.sheetSynced ? 'Tersinkron' : 'Belum Tersinkron',
      g.id,
    ];
    styleTableRow(r, idx % 2 === 1, [1]);
  });

  autoFitColumns(dataSheet, 10, 44);
  dataSheet.getColumn(1).width = 7;

  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

