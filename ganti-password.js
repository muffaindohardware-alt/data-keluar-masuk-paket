// Pemakaian: node ganti-password.js hardware passwordbaru
require("dotenv").config();
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
(async () => {
  const [u, p] = process.argv.slice(2);
  if (!u || !p || p.length < 6) {
    console.log("Pemakaian: node ganti-password.js <username> <password-baru, minimal 6 karakter>");
    process.exit(1);
  }
  const c = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost", port: +(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root", password: process.env.DB_PASS || "",
    database: process.env.DB_NAME || "db_paket",
  });
  const [r] = await c.query("UPDATE users SET password_hash=? WHERE username=?", [await bcrypt.hash(p, 10), u]);
  console.log(r.affectedRows ? "Password berhasil diubah." : "Username tidak ditemukan.");
  await c.end();
})();
