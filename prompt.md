# Referensi Konfigurasi & Perbaikan Subpath Apache (`rtkas`)

Dokumen ini mencatat perubahan yang dilakukan agar projek **`rtkas`** dapat berjalan di subpath **`http://160.19.19.246:2524/rtkas`** berdampingan dengan aplikasi lain di XAMPP Apache tanpa bentrok port maupun mengganggu aplikasi utama (`ISP`).

---

## 1. Ringkasan Perubahan pada Projek `rtkas`

### A. Port Khusus & Database MySQL (`backend/.env` & MySQL)
- Port diubah dari `5000` (sudah dipakai backend `ISP`) menjadi **`PORT=5003`**, dan `CLIENT_URL=http://localhost:5003`.
- Database `rtkas_db` sebelumnya belum ada di MySQL (`ER_BAD_DB_ERROR`), sehingga dibuat di MySQL XAMPP (`CREATE DATABASE IF NOT EXISTS rtkas_db ...`) lalu diisi data awal lewat `npm run seed`.

### B. Perbaikan Redirect Trailing Slash (`backend/src/app.js`)
- **Masalah**: `app.get('/rtkas', ...)` di Express 4 ikut mencocokkan `/rtkas/` sehingga berpotensi redirect berulang.
- **Perbaikan**: Menggunakan middleware yang memeriksa `pathname` secara persis serta mempertahankan query string (misal `?desa=2`):
  ```js
  app.use('/rtkas', (req, res, next) => {
    const [pathname, search] = req.originalUrl.split('?');
    if (pathname === '/rtkas') {
      return res.redirect(301, `/rtkas/${search ? `?${search}` : ''}`);
    }
    next();
  });
  ```

### C. Socket.IO Subpath & CORS (`backend/server.js` & `frontend/src/services/socket.js`)
- **Masalah**:
  - `backend/server.js` membatasi CORS Socket.IO hanya ke `CLIENT_URL` (`http://localhost:5000`), sehingga akses dari `http://160.19.19.246:2524` ditolak.
  - `frontend/src/services/socket.js` terhubung ke `/socket.io` default, yang bentrok dengan rule `/socket.io/` milik `ISP` di `httpd-vhosts.conf`.
- **Perbaikan**:
  - `backend/server.js`: `cors: { origin: true, methods: ['GET', 'POST', 'PUT', 'DELETE'], credentials: true }`.
  - `frontend/src/services/socket.js`: menggunakan `path: window.location.pathname.startsWith('/rtkas') ? '/rtkas/socket.io' : '/socket.io'`.

### D. Unduhan PDF `/storage` di Subpath (`frontend/src/pages/Surat/SuratList.jsx`)
- Menambahkan prefix `/rtkas` pada `surat.pdfUrl` (`/storage/pdfs/...` → `/rtkas/storage/pdfs/...`) saat diakses di bawah `/rtkas`, lalu build ulang `frontend/` dan salin `dist/` ke `backend/public/`.

### E. Proxy Apache & WebSocket (`C:\xampp\apache\conf\apps\rtkas.conf`)
- Mengarahkan `/rtkas/socket.io` (WebSocket & polling) serta `/rtkas` ke port `5003`:
  ```apache
  ProxyPass /rtkas/socket.io http://127.0.0.1:5003/socket.io upgrade=websocket
  ProxyPassReverse /rtkas/socket.io http://127.0.0.1:5003/socket.io
  ProxyPass /rtkas http://127.0.0.1:5003/rtkas
  ProxyPassReverse /rtkas http://127.0.0.1:5003/rtkas
  ```

### F. Isolasi Proses & AutoStart (`scripts/start-server.bat` & `Rtkas-AutoStart.vbs`)
- Mode `--bg` menjalankan full path `node "%BACKEND_DIR%\server.js"`.
- Filter `Stop-Process` memakai `*rtkas*server.js*` agar tidak mengganggu projek lain.
- Default `APP_PORT` diset ke `5003`, dan generator `rtkas.conf` ikut menuliskan rule `/rtkas/socket.io`.

---

## 2. Daftar Port Terpakai di Server (Jangan Bentrok!)
| Projek | Path URL | Port | Database |
| :--- | :--- | :--- | :--- |
| `ISP` (Jangan diubah) | `/` | `3000` (Frontend), `5000` (Backend) | `isp_management` |
| `subangjobspace` | `/subangjobspace` | `5001` | `subangjobspace_db` (MySQL) |
| `mtv` | `/mtv` | `5002` | JSON (`channels.json`) |
| `rtkas` | `/rtkas` | `5003` | `rtkas_db` (MySQL) |
| **Projek Baru Berikutnya** | `/<nama-app>` | **`5004+`** | `<nama_app>_db` (MySQL) |

---

## 3. Template Prompt untuk Membuat Projek Baru di Subpath Apache

Gunakan prompt di bawah ini saat membuat projek baru agar langsung kompatibel dengan `http://160.19.19.246:2524/<nama-app>` tanpa mengutak-atik projek lain:

```text
Buatkan projek web fullstack (Node.js/Express + React Vite) di folder C:\xampp\htdocs\<nama-app> yang siap diakses di subpath Apache XAMPP: http://160.19.19.246:2524/<nama-app>.
Aturan wajib agar tidak bentrok dengan projek yang sudah ada (ISP di port 3000/5000, subangjobspace di 5001, mtv di 5002, rtkas di 5003):
1. Gunakan port backend unik (misal PORT=5004) di backend/.env, jangan gunakan port 5000.
2. Gunakan MySQL XAMPP (mysql2 + Sequelize/driver JS murni, hindari sqlite3 native binding di Node v24), buat database <nama_app>_db dan seeder otomatis.
3. Di frontend Vite:
   - Set `base: './'` di vite.config.js dan build ke `backend/public/`.
   - Di `services/api.js`, deteksi subpath: `window.location.pathname.startsWith('/<nama-app>') ? '/<nama-app>/api' : '/api'`.
   - Semua URL relatif ke backend (/api/..., /storage/..., /uploads/...) wajib diprefix `/<nama-app>` saat diakses melalui subpath.
   - Jika memakai Socket.IO: gunakan `path: window.location.pathname.startsWith('/<nama-app>') ? '/<nama-app>/socket.io' : '/socket.io'` di frontend, dan di backend izinkan `cors: { origin: true, credentials: true }`.
4. Di backend Express (`src/app.js`):
   - Mount API di `/api` dan `/<nama-app>/api`.
   - Untuk redirect trailing slash tanpa infinite loop di Express 4, gunakan:
     app.use('/<nama-app>', (req, res, next) => {
       const [pathname, search] = req.originalUrl.split('?');
       if (pathname === '/<nama-app>') return res.redirect(301, `/<nama-app>/${search ? `?${search}` : ''}`);
       next();
     });
   - Mount static `express.static(publicPath)` di `/<nama-app>` dan `/`.
5. Di `scripts/start-server.bat`:
   - Mode `--bg` jalankan `node "%BACKEND_DIR%\server.js"` (full path) dan saat restart hanya stop proses `*<nama-app>*server.js*` agar tidak mematikan server projek lain.
   - Generate `C:\xampp\apache\conf\apps\<nama-app>.conf` (tambahkan `ProxyPass /<nama-app>/socket.io http://127.0.0.1:<PORT>/socket.io upgrade=websocket` jika memakai Socket.IO, lalu `ProxyPass /<nama-app> http://127.0.0.1:<PORT>/<nama-app>` dan `ProxyPassReverse`).
   - Pasang VBS AutoStart di folder Startup Windows dan restart service `Apache2.4`. Jangan ubah file projek lain atau httpd-vhosts.conf.
```
