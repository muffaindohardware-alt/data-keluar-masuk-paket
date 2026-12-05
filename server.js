require("dotenv").config();
const path = require("path");
const express = require("express");
const session = require("express-session");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const ExcelJS = require("exceljs");

const PORT = +(process.env.PORT || 3000);
const app = express();
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: +(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "",
  database: process.env.DB_NAME || "db_paket",
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true, // kolom DATE dikirim sebagai teks YYYY-MM-DD
  charset: "utf8mb4",
});

if (process.env.TRUST_PROXY) app.set("trust proxy", 1);
app.use(express.json({ limit: "100kb" }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "ganti-rahasia-ini-di-file-env",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.COOKIE_SECURE === "true", // isi true jika memakai HTTPS
      maxAge: 1000 * 60 * 60 * 12,
    },
  })
);
app.use(express.static(path.join(__dirname, "public")));

/* ---------- helper ---------- */
const ROLE = { hardware: "Hardware", cs: "Customer Service", visit: "Pengunjung" };
const STATUS = ["urgent", "segera", "terkirim", "belum", "selesai", "dari_lokasi"];
const LABEL = { urgent: "Belum Dikirim - Urgent", segera: "Belum Dikirim - Segera", terkirim: "Terkirim", belum: "Belum Kembali", selesai: "Selesai", dari_lokasi: "Kiriman dari Lokasi" };
const BULAN = ["", "januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];
const bad = (m, status = 400) => Object.assign(new Error(m), { status });
const t = (v) => String(v == null ? "" : v).trim();
const wrap = (fn) => (req, res) =>
  fn(req, res).catch((e) => {
    if (e.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Data dengan nama tersebut sudah ada." });
    if (e.code === "ER_ROW_IS_REFERENCED_2") return res.status(409).json({ error: "Data masih dipakai, tidak bisa dihapus." });
    if (e.status) return res.status(e.status).json({ error: e.message });
    console.error(e);
    res.status(500).json({ error: "Terjadi kesalahan di server." });
  });
const auth = (req, res, next) => (req.session.user ? next() : res.status(401).json({ error: "Silakan login terlebih dahulu." }));

// Akun pengunjung (visit) hanya boleh melihat: semua perubahan data ditolak
app.use("/api", (req, res, next) => {
  const bebas = ["/login", "/logout"].includes(req.path);
  if (!bebas && req.method !== "GET" && req.session.user && req.session.user.ro)
    return res.status(403).json({ error: "Akun pengunjung hanya bisa melihat data." });
  next();
});

/* ---------- login ---------- */
const gagal = new Map(); // pembatas percobaan login per IP
app.post("/api/login", wrap(async (req, res) => {
  const ip = req.ip, g = gagal.get(ip) || { n: 0, t: Date.now() };
  if (Date.now() - g.t > 10 * 60 * 1000) { g.n = 0; g.t = Date.now(); }
  if (g.n >= 8) throw bad("Terlalu banyak percobaan. Coba lagi dalam 10 menit.", 429);
  const [rows] = await pool.query("SELECT * FROM users WHERE username=?", [t(req.body.username).toLowerCase()]);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(String(req.body.password || ""), u.password_hash))) {
    g.n++; gagal.set(ip, g);
    throw bad("Username atau password salah.", 401);
  }
  gagal.delete(ip);
  req.session.user = { id: u.id_user, nama: u.nama, role: ROLE[u.role], ro: u.role === "visit" };
  res.json(req.session.user);
}));
app.post("/api/logout", (req, res) => req.session.destroy(() => res.json({ ok: true })));
app.get("/api/me", auth, (req, res) => res.json(req.session.user));

/* ---------- paket ---------- */
const SEL_PAKET = `SELECT CAST(p.id_paket AS CHAR) id, l.nama_lokasi lokasi, p.tanggal tgl, p.kendala, p.keterangan,
  p.resi, p.ekspedisi, p.barang, p.status, p.dibuat_oleh oleh, p.diubah_oleh diubahOleh
  FROM paket p JOIN lokasi l ON l.id_lokasi = p.id_lokasi`;

async function dataPaket(b) {
  const [r] = await pool.query("SELECT id_lokasi FROM lokasi WHERE nama_lokasi=?", [t(b.lokasi)]);
  if (!r[0]) throw bad("Lokasi tidak ada di daftar. Tambahkan lewat menu Tambah Lokasi.");
  if (!STATUS.includes(b.status)) throw bad("Status tidak valid.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t(b.tgl))) throw bad("Tanggal tidak valid.");
  if (!t(b.kendala)) throw bad("Kendala wajib diisi.");
  return [r[0].id_lokasi, t(b.tgl), t(b.kendala), t(b.keterangan), t(b.resi), t(b.ekspedisi), t(b.barang), b.status];
}
app.get("/api/paket", auth, wrap(async (req, res) => {
  const [rows] = await pool.query(SEL_PAKET + " ORDER BY p.tanggal DESC, p.id_paket DESC");
  res.json(rows);
}));
app.post("/api/paket", auth, wrap(async (req, res) => {
  const d = await dataPaket(req.body), u = req.session.user.role;
  const [r] = await pool.query(
    "INSERT INTO paket (id_lokasi,tanggal,kendala,keterangan,resi,ekspedisi,barang,status,dibuat_oleh,diubah_oleh) VALUES (?,?,?,?,?,?,?,?,?,?)",
    [...d, u, u]
  );
  res.json({ id: String(r.insertId) });
}));
app.put("/api/paket/:id", auth, wrap(async (req, res) => {
  const d = await dataPaket(req.body);
  const [r] = await pool.query(
    "UPDATE paket SET id_lokasi=?,tanggal=?,kendala=?,keterangan=?,resi=?,ekspedisi=?,barang=?,status=?,diubah_oleh=? WHERE id_paket=?",
    [...d, req.session.user.role, req.params.id]
  );
  if (!r.affectedRows) throw bad("Paket tidak ditemukan.", 404);
  res.json({ ok: true });
}));
app.delete("/api/paket/:id", auth, wrap(async (req, res) => {
  await pool.query("DELETE FROM paket WHERE id_paket=?", [req.params.id]);
  res.json({ ok: true });
}));

/* ---------- lokasi ---------- */
async function idKategori(nama) {
  const [r] = await pool.query("SELECT id_kategori FROM kategori WHERE nama_kategori=?", [t(nama)]);
  if (!r[0]) throw bad("Kategori tidak valid.");
  return r[0].id_kategori;
}
app.get("/api/lokasi", auth, wrap(async (req, res) => {
  const [rows] = await pool.query(
    "SELECT CAST(l.id_lokasi AS CHAR) id, l.nama_lokasi nama, k.nama_kategori kat FROM lokasi l JOIN kategori k ON k.id_kategori=l.id_kategori ORDER BY l.nama_lokasi"
  );
  res.json(rows);
}));
app.post("/api/lokasi", auth, wrap(async (req, res) => {
  if (!t(req.body.nama)) throw bad("Nama lokasi wajib diisi.");
  const [r] = await pool.query("INSERT INTO lokasi (id_kategori, nama_lokasi) VALUES (?,?)", [await idKategori(req.body.kat), t(req.body.nama)]);
  res.json({ id: String(r.insertId) });
}));
app.put("/api/lokasi/:id", auth, wrap(async (req, res) => {
  if (!t(req.body.nama)) throw bad("Nama lokasi wajib diisi.");
  await pool.query("UPDATE lokasi SET id_kategori=?, nama_lokasi=? WHERE id_lokasi=?", [await idKategori(req.body.kat), t(req.body.nama), req.params.id]);
  res.json({ ok: true });
}));
app.delete("/api/lokasi/:id", auth, wrap(async (req, res) => {
  await pool.query("DELETE FROM lokasi WHERE id_lokasi=?", [req.params.id]);
  res.json({ ok: true });
}));

/* ---------- alat ---------- */
app.get("/api/alat", auth, wrap(async (req, res) => {
  const [rows] = await pool.query("SELECT CAST(id_alat AS CHAR) id, nama_alat nama FROM alat ORDER BY nama_alat");
  res.json(rows);
}));
app.post("/api/alat", auth, wrap(async (req, res) => {
  if (!t(req.body.nama)) throw bad("Nama alat wajib diisi.");
  const [r] = await pool.query("INSERT INTO alat (nama_alat) VALUES (?)", [t(req.body.nama)]);
  res.json({ id: String(r.insertId) });
}));
app.put("/api/alat/:id", auth, wrap(async (req, res) => {
  if (!t(req.body.nama)) throw bad("Nama alat wajib diisi.");
  await pool.query("UPDATE alat SET nama_alat=? WHERE id_alat=?", [t(req.body.nama), req.params.id]);
  res.json({ ok: true });
}));
app.delete("/api/alat/:id", auth, wrap(async (req, res) => {
  await pool.query("DELETE FROM alat WHERE id_alat=?", [req.params.id]);
  res.json({ ok: true });
}));

/* ---------- export Excel: mengikuti bulan dan tahun terpilih ---------- */
app.get("/api/export/:jenis", auth, wrap(async (req, res) => {
  const jenis = req.params.jenis;
  if (!["terkirim", "belum-kembali"].includes(jenis)) throw bad("Jenis export tidak dikenal.", 404);
  const bulan = +req.query.bulan || 0, tahun = +req.query.tahun || 0;
  const w = [], a = [];
  if (tahun) { w.push("YEAR(p.tanggal)=?"); a.push(tahun); }
  if (bulan) { w.push("MONTH(p.tanggal)=?"); a.push(bulan); }
  w.push(jenis === "terkirim" ? "p.status IN ('terkirim','belum','selesai')" : "p.status='belum'");
  const [rows] = await pool.query(SEL_PAKET + " WHERE " + w.join(" AND ") + " ORDER BY p.tanggal, p.id_paket", a);
  if (!rows.length) throw bad("Tidak ada data pada bulan dan tahun yang dipilih.", 404);

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Laporan", {
    views: [{ state: "frozen", ySplit: 1 }],
    pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: "1:1" },
  });
  ws.columns = [
    { header: "No", key: "no", width: 5 }, { header: "Dikirim ke", key: "lokasi", width: 26 },
    { header: "Kendala", key: "kendala", width: 30 }, { header: "Keterangan", key: "keterangan", width: 26 },
    { header: "Resi", key: "resi", width: 20 }, { header: "Ekspedisi", key: "ekspedisi", width: 11 },
    { header: "Tanggal", key: "tgl", width: 12 }, { header: "Barang belum kembali ke admin stock", key: "barang", width: 36 },
    { header: "Status", key: "status", width: 22 },
  ];
  rows.forEach((r, i) => ws.addRow({ ...r, no: i + 1, tgl: r.tgl.split("-").reverse().join("/"), status: LABEL[r.status] }));
  const h = ws.getRow(1);
  h.font = { bold: true, color: { argb: "FFFFFFFF" } };
  h.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F7A52" } };
  ws.eachRow((row) => row.eachCell((c) => {
    c.alignment = { vertical: "top", wrapText: true };
    c.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
  }));
  ws.autoFilter = { from: "A1", to: "I1" };

  const nama = `paket-${jenis}-${bulan ? BULAN[bulan] : "semua-bulan"}-${tahun || "semua-tahun"}.xlsx`;
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename="${nama}"`);
  await wb.xlsx.write(res);
  res.end();
}));

/* ---------- jalankan ---------- */
async function buatAkunAwal() {
  // izinkan role "visit" pada tabel users (aman dijalankan berulang kali)
  await pool.query("ALTER TABLE users MODIFY role ENUM('hardware','cs','visit') NOT NULL");
  const [[{ n }]] = await pool.query("SELECT COUNT(*) n FROM users");
  const [[{ v }]] = await pool.query("SELECT COUNT(*) v FROM users WHERE role='visit'");
  const akun = [
    ["hardware", "Tim Hardware", "hardware", process.env.PASS_HARDWARE || "hardware2026"],
    ["cs", "Customer Service", "cs", process.env.PASS_CS || "cs2026"],
    ["visit", "Pengunjung", "visit", process.env.PASS_VISIT || "visit2026"],
  ];
  for (const [u, nama, role, pw] of akun) {
    if (role === "visit" ? v : n) continue; // hardware/cs hanya dibuat saat tabel kosong; visit dibuat jika belum ada
    await pool.query("INSERT INTO users (username,nama,role,password_hash) VALUES (?,?,?,?)", [u, nama, role, await bcrypt.hash(pw, 10)]);
    console.log("Akun dibuat:", u, "(ganti password dengan: node ganti-password.js " + u + " passwordbaru)");
  }
}
(async () => {
  try {
    await pool.query("SELECT 1");
    await buatAkunAwal();
  } catch (e) {
    console.error("Gagal terhubung ke MySQL:", e.message);
    console.error("Pastikan database.sql sudah diimport dan isi file .env sudah benar.");
    process.exit(1);
  }
  app.listen(PORT, () => console.log(`Dashboard berjalan di http://localhost:${PORT}`));
})();
