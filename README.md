# 🏘️ SIM-RT (Sistem Informasi Manajemen RT/RW)

Aplikasi web Sistem Informasi Manajemen RT/RW berbasis MERN Stack dengan fitur Real-time Panic Button (Socket.io), WhatsApp Blaster (`whatsapp-web.js`), dan Otomatisasi Dokumen Surat Pengantar (PDFKit).

---

## 🌟 Fitur Utama

1. **Panic Button Real-time & WA Blaster**:
   - Warga menekan tombol Panic Button di aplikasi web.
   - Sinyal darurat disiarkan secara real-time via **Socket.io** ke seluruh dashboard pengurus RT dengan koordinat & lokasi blok.
   - Bot WhatsApp otomatis mengirim pesan peringatan darurat ke nomor WhatsApp pengurus RT dan tim keamanan lingkungan.
2. **Administrasi Surat Pengantar & PDF**:
   - Warga mengajukan permohonan surat keterangan/pengantar (KTP, Domisili, Nikah, dll).
   - Pengurus RT melakukan verifikasi & approval dengan satu klik.
   - Dokumen format PDF resmi lengkap dengan Kop Surat RT, penomoran otomatis, dan tanda tangan langsung ter-generate dan siap diunduh/dicetak.
3. **Pembukuan Kas & Iuran Lingkungan**:
   - Pencatatan kas masuk dan keluar secara transparan.
   - Tracking pembayaran iuran warga bulanan.
   - Ringkasan total pemasukan, pengeluaran, dan saldo kas terkini.
4. **Data Kependudukan Warga**:
   - Manajemen CRUD data warga (Nama, NIK, No. HP, Blok/Nomor Rumah, Status Tempat Tinggal).
   - Manajemen kontak darurat untuk broadcast WhatsApp.
5. **Registrasi Mandiri Warga & Pengurus RT**:
   - Pendaftaran akun mandiri dengan pemilihan peran (Warga Biasa / Pengurus RT) melalui halaman Register.
   - Validasi NIK 16 digit, konfirmasi password, status tempat tinggal (tetap/kontrak/kost).
6. **Galang Bantuan untuk Warga (Crowdfunding Sosial)**:
   - Pengurus RT membuka program penggalangan bantuan (medis, santunan duka, bencana, yatim & dhuafa, fasilitas umum).
   - Warga dapat menyalurkan donasi & menuliskan doa/pesan, dengan progress bar terhadap target donasi.
7. **Jadwal Ronda & Siskamling**:
   - Penjadwalan regu ronda per hari (Senin–Minggu) beserta koordinator, anggota piket, jam jaga, dan lokasi pos kamling.
8. **Kelola Kegiatan Lingkungan**:
   - Penjadwalan agenda warga (kerja bakti, posyandu balita & lansia, rapat warga, pengajian, olahraga, hari besar).
   - Warga dapat melakukan konfirmasi kehadiran (RSVP) dan pengurus dapat mengubah status kegiatan.
9. **Arisan Warga**:
   - Manajemen kelompok arisan (iuran per putaran, periode bulanan/mingguan, daftar peserta).
   - Kocokan arisan acak (lucky draw) yang adil dengan pencatatan riwayat pemenang dan nominal diterima otomatis.

---

## 🧭 Alur Halaman Frontend

- **Belum Login (Halaman Publik)**:
  - `Landing Page` — profil RT, ringkasan statistik kas/kegiatan/galang bantuan, dan penjelasan fitur.
  - `Login` — masuk menggunakan NIK & password (tersedia tombol akun demo cepat).
  - `Register` — pendaftaran warga/pengurus RT. Bisa dilalui dari Landing Page atau tautan di halaman Login.
- **Sudah Login (Dashboard)**:
  - Dashboard, Surat Pengantar, Kas & Iuran, Galang Bantuan, Jadwal Ronda, Kegiatan, Arisan, dan Data Warga (khusus Pengurus RT).
  - Navigasi memakai **Sidebar Floating di kiri** dengan tombol **hamburger** (collapse/expand). Pada layar kecil (< 900px) sidebar berubah menjadi panel geser (off-canvas) yang bisa dibuka lewat tombol hamburger mengapung.
  - Dashboard menampilkan **grafik ringkasan** (SVG/CSS murni, tanpa library chart): arus kas masuk/keluar 6 bulan terakhir, distribusi status surat pengantar, sebaran regu ronda per hari, dan progres galang bantuan warga.

---

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB dengan Mongoose ODM
- **Real-time Engine**: Socket.io
- **Integrasi Bot**: `whatsapp-web.js` dengan LocalAuth
- **PDF Generator**: `pdfkit`
- **Frontend**: React.js (Vite)
- **Styling**: **Pure Plain CSS** (Tanpa Tailwind CSS sesuai ketentuan)

---

## 🚀 Panduan Menjalankan Aplikasi

### 1. Prasyarat
- Node.js (v18 atau lebih baru)
- MongoDB Server aktif (lokal di port `27017` atau gunakan MongoDB Atlas)

---

### 2. Setup Backend

Buka terminal pada direktori `backend`:

```powershell
cd backend
npm.cmd install
```

Salin file environment:
```powershell
copy .env.example .env
```

*(Opsional)* Jika ingin mengaktifkan Bot WhatsApp otomatis, ubah di `.env`:
```env
ENABLE_WA_BOT=true
```
*(Catatan: Saat diset `true`, QR code WhatsApp akan muncul di terminal saat server pertama kali dijalankan. Scan dengan nomor WhatsApp pengurus RT)*

Jalankan Database Seeder (Membuat akun demo Admin & Warga):
```powershell
npm.cmd run seed
```

Jalankan Server Backend:
```powershell
npm.cmd run dev
```
*Server API & Socket.io akan berjalan di `http://localhost:5000`.*

---

### 3. Setup Frontend

Buka terminal baru pada direktori `frontend`:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```
*Aplikasi web React akan terbuka di `http://localhost:5173`.*

---

## 🔑 Akun Demo (Setelah Menjalankan `npm run seed`)

| Role | NIK | Password | Keterangan |
| :--- | :--- | :--- | :--- |
| **Pengurus RT (Admin)** | `3171010101900001` | `password123` | Akses penuh (Validasi surat, kas, kelola warga, pantau alarm darurat) |
| **Warga (User)** | `3171010102920002` | `password123` | Akses warga (Tekan Panic Button, request surat, lihat laporan kas) |
| **Satpam / Keamanan** | `3171010103930003` | `password123` | Penerima broadcast darurat WhatsApp |

### jika beda RT  
http://localhost:5173/?rt=001
