# Sistem Informasi Buku Tamu Digital

**Digital Guest Book & Visitor Management System**

[![Next.js](https://img.shields.io/badge/Next.js-16.5.1-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-61DAFB?logo=react)](https://react.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-12-FFCA28?logo=firebase)](https://firebase.google.com/)
[![Tailwind
CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Version](https://img.shields.io/badge/Version-2.0.0-blue)](#)

Aplikasi web untuk pencatatan, pemantauan, pengelolaan, dan pelaporan
kunjungan tamu secara digital pada **Kantor Kementerian Agama Kota
Medan**.

Proyek ini dikembangkan oleh **Adli Rahman Harun Harahap**, mahasiswa
Program Studi Ilmu Komputer, **Universitas Islam Negeri Sumatera Utara
(UINSU)**, sebagai proyek tugas magang.

Sistem ini dirancang untuk menggantikan pencatatan buku tamu fisik
dengan platform digital yang lebih terstruktur, mudah dicari, efisien,
serta mendukung pembuatan laporan kunjungan untuk kebutuhan administrasi
dan pimpinan.

------------------------------------------------------------------------

## Daftar Isi

-   [Publikasi Ilmiah](#-publikasi-ilmiah)
-   [Tangkapan Layar](#-tangkapan-layar-aplikasi)
-   [Fitur Utama](#-fitur-utama)
-   [Arsitektur dan Teknologi](#-arsitektur--teknologi)
-   [Struktur Rute](#-struktur-rute-aplikasi)
-   [Instalasi dan Konfigurasi](#-menjalankan-proyek-secara-lokal)
-   [Penulis](#-penulis)

------------------------------------------------------------------------

## Publikasi Ilmiah

[![Sinta
5](https://img.shields.io/badge/Accreditation-Sinta%205-green)](https://sinta.kemdikbud.go.id/)

Implementasi awal sistem ini (**versi 1.0**) telah dipublikasikan dalam
jurnal ilmiah terakreditasi Sinta 5.

  --------------------------------------------------------------------------------------------------------------
  Atribut                             Detail
  ----------------------------------- --------------------------------------------------------------------------
  **Judul Artikel**                   Implementasi Sistem Informasi Buku Tamu Berbasis Web pada Kantor
                                      Kementerian Agama Kota Medan

  **Nama Jurnal**                     JURITEK: Jurnal Ilmiah Teknik Mesin, Elektro dan Komputer

  **Edisi**                           Vol. 5 No. 3, November 2025

  **Halaman**                         279--290

  **Penulis**                         Adli Rahman Harun Harahap, Syarhan Azmi, Farhan Sadli Siregar

  **Institusi**                       Universitas Islam Negeri Sumatera Utara

  **DOI**                             [10.51903/juritek.v5i3.5966](https://doi.org/10.51903/juritek.v5i3.5966)

  **Publikasi**                       [Lihat Artikel
                                      Jurnal](https://journalcenter.org/index.php/JURITEK/article/view/5966)
  --------------------------------------------------------------------------------------------------------------

> **Catatan Pengembangan:** Artikel ilmiah tersebut mendokumentasikan
> implementasi awal sistem (v1.0). Repository ini merupakan pengembangan
> lanjutan (v2.0.0), dengan pembaruan menyeluruh pada antarmuka,
> keamanan sesi, sistem ekspor laporan, analitik multi-sheet, proteksi
> timeout ekspor PDF, serta sinkronisasi dua arah dengan Google
> Spreadsheet.

------------------------------------------------------------------------

## Tangkapan Layar Aplikasi

### 1. Halaman Kios Buku Tamu

Formulir registrasi kunjungan digital yang digunakan oleh tamu untuk
melakukan pencatatan kunjungan secara mandiri.

![Halaman Kios Buku
Tamu](docs/screenshots/Screenshot_20261209_142414.png)

### 2. Dashboard Analitik Admin

Dashboard pemantauan aktivitas kunjungan yang menyajikan ringkasan
statistik, grafik tren, perbandingan periode, dan aktivitas kunjungan.

![Dashboard Analitik
Admin](docs/screenshots/Dasbor%20Tamu%20Kemenag%20dengan%20Data%20Tersamarkan.png)

### 3. Halaman Login Admin

Gerbang autentikasi menggunakan Google Authentication dengan verifikasi
status pengguna melalui middleware sesi.

![Halaman Login Admin](docs/screenshots/login-page.png)

------------------------------------------------------------------------

## Fitur Utama

### 1. Pencatatan Tamu & Kios Layanan

**Route:** `/`

-   Formulir registrasi tamu digital meliputi nama, nomor HP, asal
    instansi, keperluan, tanggal, dan waktu kunjungan otomatis.
-   Kustomisasi tampilan kios melalui panel pengaturan.
-   Dukungan wallpaper bergantian dan pesan sambutan dinamis.
-   Konfigurasi pesan setelah registrasi berhasil.
-   Integrasi QR Code untuk kebutuhan akses kios.
-   Peringatan kapasitas database untuk membantu menjaga performa
    penyimpanan Firestore.

### 2. Dashboard Analitik

**Route:** `/admin`

Menyajikan informasi statistik kunjungan melalui visualisasi data
interaktif.

**Ringkasan KPI:** - Jumlah tamu hari ini. - Jumlah tamu bulan ini. -
Total kunjungan tahun berjalan. - Rata-rata kunjungan harian.

**Visualisasi dan Analisis:** - Grafik tren kunjungan berdasarkan
periode harian, mingguan, bulanan, dan tahunan. - Grafik distribusi jam
kunjungan menggunakan Recharts. - Identifikasi jam tersibuk. -
Perbandingan statistik otomatis: - Hari ini vs kemarin. - Bulan ini vs
bulan sebelumnya. - Tahun ini vs tahun sebelumnya.

### 3. Ekspor Laporan Analitik (Excel & CSV)

Sistem menyediakan fitur ekspor laporan dengan pilihan periode yang
fleksibel:

-   Bulan Ini.
-   30 Hari Terakhir.
-   Tahun Ini.
-   Semua Data.
-   Rentang Tanggal Kustom.

#### Excel Multi-Sheet (.xlsx)

Dibangun menggunakan **ExcelJS** dan **Chart.js**, menghasilkan laporan
analitik dalam beberapa worksheet.

  -----------------------------------------------------------------------
  Worksheet                           Konten
  ----------------------------------- -----------------------------------
  `Ringkasan & Grafik`                Metadata laporan, ringkasan
                                      eksekutif, total tamu, hari aktif,
                                      rata-rata harian, puncak kunjungan,
                                      audit kelengkapan data,
                                      perbandingan periode, dan tiga
                                      grafik visual.

  `Tren Harian & Mingguan`            Statistik kunjungan per tanggal,
                                      persentase, data kumulatif, serta
                                      distribusi kunjungan Senin--Minggu.

  `Distribusi Jam`                    Rekap aktivitas selama 24 jam,
                                      identifikasi jam puncak, dan grafik
                                      batang.

  `Instansi & Keperluan`              Peringkat asal atau instansi tamu
                                      serta rekapitulasi keperluan
                                      kunjungan.

  `Data Tamu Lengkap`                 Seluruh data tamu dengan Freeze
                                      Panes dan Auto Filter.
  -----------------------------------------------------------------------

#### CSV (.csv)

-   Menggunakan encoding UTF-8 BOM agar kompatibel dengan Microsoft
    Excel.
-   Memuat ringkasan statistik dan tabel distribusi.
-   Menyediakan data mentah seluruh kunjungan.

### 4. Manajemen Data Buku Tamu & Ekspor PDF

**Route:** `/admin/bukutamu`

Fitur pengelolaan data meliputi:

-   Pencarian berdasarkan nama dan instansi.
-   Filter berdasarkan rentang tanggal, bulan, dan tahun.
-   Edit data kunjungan.
-   Hapus data secara individual maupun massal.

#### Ekspor PDF dengan Proteksi Timeout

Menggunakan `@react-pdf/renderer`.

Sistem menerapkan mekanisme **Client-side Fallback** untuk
mengantisipasi kegagalan ekspor ketika jumlah data besar atau serverless
function mendekati batas waktu eksekusi.

Mekanisme tersebut mencakup:

-   Pengalihan proses pembuatan PDF ke browser untuk data di atas 400
    baris atau kondisi server mendekati batas waktu.
-   Menghindari kegagalan akibat HTTP 504 (Gateway Timeout) dan HTTP 413
    (Payload Too Large) pada jalur ekspor yang bersangkutan.
-   Pengunduhan file secara langsung ke perangkat tanpa menggunakan
    `window.open`, sehingga mengurangi risiko pemblokiran oleh pop-up
    blocker.

#### Sinkronisasi Google Spreadsheet

-   Pencadangan data kunjungan ke Google Sheets.
-   Pemulihan data yang tertunda ketika sistem utama mengalami gangguan.
-   Integrasi melalui Google Sheets API / Apps Script.

### 5. Manajemen Pengguna & Pengaturan

**Routes:** `/admin/user` dan `/admin/settings`

**Manajemen Pengguna:** - Verifikasi akun administrator baru sebelum
memperoleh akses panel. - Pengelolaan hak akses pengguna. - Validasi
status pengguna melalui sistem autentikasi.

**Pengaturan Sistem:** - Kustomisasi pesan sambutan. - Pengelolaan
wallpaper kios. - Konfigurasi QR Code. - Pembaruan pengaturan tampilan
secara real-time.

------------------------------------------------------------------------

## Arsitektur & Teknologi

### Tech Stack

  Kategori               Teknologi
  ---------------------- -----------------------------------------
  Framework              Next.js 16.5.1 (App Router & Turbopack)
  UI Library             React 19.3.1
  Styling                Tailwind CSS 4
  State Management       Redux Toolkit, Redux Persist
  Database               Firebase Firestore
  Authentication         Firebase Google Authentication
  Grafik & Visualisasi   Recharts 3, Chart.js 4
  Ekspor Excel           ExcelJS
  Ekspor PDF             @react-pdf/renderer
  Ekspor CSV             CSV UTF-8 BOM
  Integrasi Eksternal    Google Sheets API / Apps Script

### Struktur Rute Aplikasi

  -----------------------------------------------------------------------
  Route                   Fungsi                  Hak Akses
  ----------------------- ----------------------- -----------------------
  `/`                     Formulir kios buku tamu Sesi terverifikasi
                          digital                 

  `/login`                Autentikasi menggunakan Publik
                          Google                  

  `/not-verified`         Informasi status        Terautentikasi, belum
                          verifikasi akun         terverifikasi

  `/admin`                Dashboard analitik dan  Admin terverifikasi
                          ekspor laporan          

  `/admin/bukutamu`       Manajemen data tamu dan Admin terverifikasi
                          ekspor laporan          

  `/admin/user`           Verifikasi dan          Admin terverifikasi
                          manajemen pengguna      

  `/admin/settings`       Pengaturan kios dan     Admin terverifikasi
                          konfigurasi sistem      
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## Menjalankan Proyek Secara Lokal

### Prasyarat

Pastikan perangkat telah memiliki:

-   [Node.js](https://nodejs.org/) versi 20 atau lebih baru.
-   [Git](https://git-scm.com/).
-   Akun Google.
-   Project Firebase dengan Firestore dan Authentication yang telah
    dikonfigurasi.

### 1. Clone Repository

``` bash
git clone <url-repositori-anda>
cd tamu-kemenag
```

### 2. Instalasi Dependensi

``` bash
npm install
```

### 3. Konfigurasi Environment

Salin file konfigurasi contoh:

``` bash
cp .env.example .env.local
```

Kemudian isi konfigurasi Firebase dan variabel environment aplikasi
sesuai kebutuhan.

> Jangan pernah mengunggah `.env.local`, private key, service account
> credentials, atau secret API ke repository publik.

### 4. Jalankan Development Server

``` bash
npm run dev
```

Buka aplikasi melalui browser:

``` text
http://localhost:3000
```

### 5. Build Production

Untuk melakukan build aplikasi:

``` bash
npm run build
```

Jalankan production server:

``` bash
npm run start
```

------------------------------------------------------------------------

## Penulis

**Adli Rahman Harun Harahap**

Mahasiswa Program Studi Ilmu Komputer\
Universitas Islam Negeri Sumatera Utara (UINSU)

Proyek Magang:\
**Kantor Kementerian Agama Kota Medan**

------------------------------------------------------------------------

```{=html}
<p align="center">
```
`<b>`{=html}Sistem Informasi Buku Tamu Digital v2.0.0`</b>`{=html}
`<br />`{=html} Built to improve visitor management through digital
transformation.
```{=html}
</p>
```
