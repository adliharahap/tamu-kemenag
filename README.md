# Sistem Informasi Buku Tamu Digital (v2.0.0)

Aplikasi web pencatatan, pemantauan, dan pelaporan kunjungan tamu untuk **Kantor Kementerian Agama Kota Medan**.

Proyek ini dibuat oleh **Adli Rahman Harun Harahap**, mahasiswa Program Studi Ilmu Komputer, **Universitas Islam Negeri Sumatera Utara (UINSU)**, sebagai proyek tugas magang untuk menggantikan buku tamu fisik dengan sistem pencatatan digital yang terstruktur, cepat dicari, dan siap diekspor menjadi laporan pimpinan.

---

## Publikasi Ilmiah (Sinta 5)

Implementasi awal sistem ini (**versi 1.0**) telah dipublikasikan dalam jurnal ilmiah terakreditasi **Sinta 5**:

- **Judul:** Implementasi Sistem Informasi Buku Tamu Berbasis Web pada Kantor Kementerian Agama Kota Medan
- **Jurnal:** *JURITEK: Jurnal Ilmiah Teknik Mesin, Elektro dan Komputer*, Vol. 5 No. 3, November 2025, hlm. 279-290
- **Penulis:** Adli Rahman Harun Harahap, Syarhan Azmi, Farhan Sadli Siregar (UINSU)
- **DOI:** [10.51903/juritek.v5i3.5966](https://doi.org/10.51903/juritek.v5i3.5966)
- **Tautan Artikel:** [journalcenter.org/index.php/JURITEK/article/view/5966](https://journalcenter.org/index.php/JURITEK/article/view/5966)

> Catatan versi: Artikel jurnal di atas mendokumentasikan tampilan antarmuka dan fitur **v1.0**. Repositori ini merupakan pengembangan **v2.0.0** dengan pembaruan menyeluruh pada desain antarmuka, keamanan sesi, ekspor analitik multi-sheet Excel & CSV, proteksi timeout ekspor PDF, serta sinkronisasi dua arah ke Google Spreadsheet.

---

## Tangkapan Layar

Seluruh rute aplikasi (termasuk halaman kios tamu `/` dan panel admin `/admin`) dilindungi oleh autentikasi Google dan verifikasi status pengguna melalui middleware sesi (`src/proxy.js`). Berikut tampilan gerbang masuk aplikasi pada versi 2.0.0:

![Halaman Login Sistem Buku Tamu Kemenag Kota Medan](docs/screenshots/login-page.png)

---

## Fitur Utama

### 1. Pencatatan Tamu & Kios Layanan (`/`)
- Formulir registrasi tamu digital (Nama, No. HP, Asal/Instansi, Keperluan, Tanggal, dan Jam otomatis).
- Kustomisasi tampilan kios dari panel pengaturan (wallpaper bergantian, pesan sambutan dinamis, pesan sukses, dan QR Code).
- Peringatan kapasitas database otomatis untuk menjaga performa penyimpanan Firestore.

### 2. Dashboard Analitik (`/admin`)
- Ringkasan KPI: Tamu Hari Ini, Tamu Bulan Ini, Total Tahun Berjalan, dan Rata-Rata Harian.
- Grafik interaktif tren kunjungan (Harian, Mingguan, Bulanan, Tahunan) dan jam tersibuk menggunakan `Recharts`.
- Perbandingan periode otomatis (Hari Ini vs Kemarin, Bulan Ini vs Lalu, Tahun Ini vs Lalu).

### 3. Ekspor Laporan Analitik Lengkap (`.xlsx` & `.csv`)
- Pemilih rentang waktu fleksibel: Bulan Ini, 30 Hari Terakhir, Tahun Ini, Semua Data, atau Rentang Tanggal Kustom.
- **Excel (`.xlsx`) Multi-Sheet dengan Grafik (`ExcelJS` + `Chart.js`)**:
  1. `Ringkasan & Grafik`: Ringkasan eksekutif (total kunjungan, hari aktif, rata-rata harian, puncak kunjungan, jam tersibuk, audit kelengkapan data), perbandingan periode, serta 3 grafik visual (Tren Harian, Distribusi Jam, Top 10 Instansi).
  2. `Tren Harian & Mingguan`: Tabel kunjungan per tanggal (dengan persentase & kumulatif) dan distribusi hari Senin sampai Minggu.
  3. `Distribusi Jam`: Tabel aktivitas 24 jam beserta penanda jam puncak.
  4. `Instansi & Keperluan`: Peringkat asal/instansi dan rekapitulasi keperluan kunjungan.
  5. `Data Tamu Lengkap`: Tabel seluruh data tamu dengan header beku (*freeze panes*) dan *auto-filter*.
- **CSV (`.csv`) UTF-8 BOM**: Ringkasan statistik, seluruh tabel distribusi, dan data mentah tamu yang langsung terbaca rapi di Microsoft Excel.

### 4. Manajemen Data Buku Tamu & Ekspor PDF (`/admin/bukutamu`)
- Pencarian nama/instansi, filter rentang tanggal/bulan/tahun, edit data, dan hapus tunggal maupun massal.
- **Ekspor PDF (`@react-pdf/renderer`) dengan Proteksi Timeout & Unduh Langsung**:
  - Untuk data di atas 400 baris atau saat serverless function mendekati batas waktu Vercel, proses pembuatan PDF otomatis dialihkan ke browser (*client-side fallback*) agar tidak gagal karena timeout (`504`) atau batas payload (`413`).
  - File langsung terunduh ke perangkat tanpa `window.open` sehingga tidak terblokir pop-up blocker browser.
- **Sinkronisasi Google Spreadsheet**: Pencadangan data ke Google Sheets dan pemulihan data tertunda saat sistem utama gangguan.

### 5. Manajemen Pengguna & Pengaturan (`/admin/user`, `/admin/settings`)
- Verifikasi akun admin baru sebelum dapat mengakses panel.
- Pengaturan pesan sambutan, wallpaper, dan konfigurasi QR Code secara real-time.

---

## Teknologi yang Digunakan

| Kategori | Teknologi |
| --- | --- |
| Framework | Next.js 16.5.1 (App Router & Turbopack), React 19.3.1 |
| Styling | Tailwind CSS 4 |
| State Management | Redux Toolkit, Redux Persist |
| Database & Auth | Firebase 12 (Firestore & Google Authentication) |
| Visualisasi & Grafik | Recharts 3, Chart.js 4 |
| Ekspor Dokumen | ExcelJS (`.xlsx`), `@react-pdf/renderer` (`.pdf`), CSV UTF-8 BOM |
| Integrasi Eksternal | Google Sheets API / Apps Script (`/api/sheets`) |

---

## Menjalankan Proyek Secara Lokal

### Prasyarat
- Node.js 20 atau lebih baru
- Akun & proyek Firebase (Firestore + Authentication)

### Langkah Instalasi

1. Clone repositori dan pasang dependensi:
   ```bash
   git clone <url-repositori-anda>
   cd tamu-kemenag
   npm install
   ```

2. Salin berkas contoh environment dan isi konfigurasi Firebase serta aplikasi Anda:
   ```bash
   cp .env.example .env.local
   ```

3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) di browser.

4. Untuk build produksi:
   ```bash
   npm run build
   npm run start
   ```

---

## Penulis

**Adli Rahman Harun Harahap**  
Mahasiswa Ilmu Komputer, Universitas Islam Negeri Sumatera Utara (UINSU)  
Proyek Magang di Kantor Kementerian Agama Kota Medan
