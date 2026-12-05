# Dashboard Paket Perbaikan Alat (Node.js + MySQL)

## Struktur file
```
dashboard-paket/
├── server.js            server Express + API MySQL + export Excel
├── database.sql         tabel + data awal (146 lokasi, 13 paket)
├── migrasi-status-dari-lokasi.sql   dijalankan sekali jika database lama sudah diimport
├── package.json         daftar modul
├── .env.example         contoh pengaturan (salin menjadi .env)
├── ganti-password.js    alat untuk mengganti password user
└── public/              tampilan (index.html, style.css, app.js)
```

## Cara menjalankan
1. Pasang Node.js 18 atau lebih baru dan MySQL/MariaDB.
2. Import `database.sql` (phpMyAdmin > Import, atau `mysql -u root -p < database.sql`).
3. Salin `.env.example` menjadi `.env`, lalu isi DB_USER, DB_PASS, dan SESSION_SECRET.
4. Jalankan:
   ```
   npm install
   npm start
   ```
5. Buka http://localhost:3000

## Login awal
| Username | Password |
|---|---|
| hardware | hardware2026 |
| cs | cs2026 |
| visit | visit2026 |

Akun `visit` hanya bisa melihat data (tombol tambah dan edit disembunyikan, perubahan ditolak server). Akun ini dibuat otomatis saat server dijalankan jika belum ada.

Akun dibuat otomatis saat server pertama kali jalan. Ganti password:
`node ganti-password.js hardware passwordbaru`

## Catatan pemasangan di server
- Jalankan terus-menerus dengan `pm2 start server.js --name paket`.
- Pakai HTTPS (nginx/Caddy), lalu isi `COOKIE_SECURE=true` dan `TRUST_PROXY=1` di `.env`.
- Sesi login disimpan di memori server, jadi pengguna harus login ulang setelah server restart.
