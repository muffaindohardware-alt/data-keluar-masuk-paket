-- ============================================================
-- Database : db_paket  (Dashboard Paket Perbaikan Alat)
-- Cara pakai: phpMyAdmin > tab Import > pilih file ini > Go
--             atau: mysql -u root -p < database.sql
-- Data kategori + 146 lokasi diambil dari db_lokasi.sql
-- ============================================================
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS `db_paket` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `db_paket`;

DROP TABLE IF EXISTS `paket`;
DROP TABLE IF EXISTS `lokasi`;
DROP TABLE IF EXISTS `kategori`;
DROP TABLE IF EXISTS `alat`;
DROP TABLE IF EXISTS `users`;

CREATE TABLE `kategori` (
  `id_kategori` int(11) NOT NULL AUTO_INCREMENT,
  `nama_kategori` varchar(50) NOT NULL,
  `keterangan` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id_kategori`),
  UNIQUE KEY `uk_nama_kategori` (`nama_kategori`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `lokasi` (
  `id_lokasi` int(11) NOT NULL AUTO_INCREMENT,
  `id_kategori` int(11) NOT NULL,
  `nama_lokasi` varchar(100) NOT NULL,
  PRIMARY KEY (`id_lokasi`),
  UNIQUE KEY `uk_nama_lokasi` (`nama_lokasi`),
  KEY `idx_id_kategori` (`id_kategori`),
  CONSTRAINT `fk_lokasi_kategori` FOREIGN KEY (`id_kategori`) REFERENCES `kategori` (`id_kategori`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `kategori` (`id_kategori`, `nama_kategori`, `keterangan`) VALUES
(1, 'Rutan', 'Rumah Tahanan Negara'),
(2, 'Lapas', 'Lembaga Pemasyarakatan'),
(3, 'LPN', 'Lembaga Pemasyarakatan Narkotika'),
(4, 'LPP', 'Lembaga Pemasyarakatan Perempuan'),
(5, 'LPKA', 'Lembaga Pembinaan Khusus Anak'),
(6, 'RTP', 'Rumah Tahanan Pusat (RTP)'),
(7, 'Ponpes', 'Pondok Pesantren'),
(8, 'Sekolah', 'Sekolah'),
(9, 'Lainnya', 'Teknisi, hardware, admin, dan lainnya');

INSERT INTO `lokasi` (`id_lokasi`, `id_kategori`, `nama_lokasi`) VALUES
(1, 9, 'Teknisi Limin'),
(2, 9, 'Hardware Andika'),
(3, 9, 'Admin Stock'),
(4, 9, 'Teknisi Latif'),
(5, 9, 'Teknisi Alfin'),
(6, 1, 'Rutan Purworejo'),
(7, 7, 'Ponpes Assalam'),
(8, 1, 'Rutan Boyolali'),
(9, 1, 'Rutan Purbalingga'),
(10, 1, 'Rutan Banyumas'),
(11, 1, 'Rutan Wonosobo'),
(12, 2, 'Lapas Pekalongan'),
(13, 1, 'Rutan Pekalongan'),
(14, 2, 'Lapas Batang'),
(15, 1, 'Rutan Demak'),
(16, 1, 'Rutan Jepara'),
(17, 2, 'Lapas Purwodadi'),
(18, 1, 'Rutan Blora'),
(19, 4, 'LPP Semarang'),
(20, 1, 'Rutan Surakarta'),
(21, 2, 'Lapas Magelang'),
(22, 1, 'Rutan Kebumen'),
(23, 1, 'Rutan Pemalang'),
(24, 2, 'Lapas Sragen'),
(25, 2, 'Lapas Tegal'),
(26, 2, 'Lapas Brebes'),
(27, 2, 'Lapas Slawi'),
(28, 2, 'Lapas Purwokerto'),
(29, 8, 'SMP IT Ihsanul Fikri'),
(30, 3, 'LPN Purwokerto'),
(31, 7, 'Ponpes Darunnaim Lungge'),
(32, 7, 'Ponpes Darul Falah Dawung'),
(33, 7, 'Ponpes Darul Arqom'),
(34, 7, 'Ponpes Tazakka'),
(35, 7, 'Ponpes Roudhotul Ulum'),
(36, 2, 'Lapas Klaten'),
(37, 2, 'Lapas Ngaseman NK'),
(38, 7, 'Ponpes Raudlotul Ulum II'),
(39, 3, 'LPN Nusakambangan'),
(40, 7, 'Ponpes Darul Amanah'),
(41, 7, 'Ponpes Miftakhul Ulum'),
(42, 2, 'Lapas Pati'),
(43, 1, 'Rutan Rembang'),
(44, 2, 'Lapas Wonogiri'),
(45, 2, 'Lapas Terbuka Nusakambangan'),
(46, 1, 'Rutan Salatiga'),
(47, 5, 'LPKA Kutoarjo'),
(48, 7, 'Ponpes Wiriosoedarmo Gombong'),
(49, 7, 'Ponpes MBS Bumiayu Brebes'),
(50, 1, 'Rutan Banjarnegara'),
(51, 2, 'Lapas Karanganyar'),
(52, 7, 'Ponpes Dawung Putri'),
(53, 2, 'Lapas Tulung Agung'),
(54, 1, 'Rutan Trenggalek'),
(55, 2, 'Lapas Jombang'),
(56, 2, 'Lapas Malang'),
(57, 2, 'Lapas Lumajang'),
(58, 2, 'Lapas Banyuwangi'),
(59, 1, 'Rutan Bangil'),
(60, 2, 'Lapas Lamongan'),
(61, 1, 'Rutan Magetan'),
(62, 1, 'Rutan Pacitan'),
(63, 3, 'LPN Pamekasan'),
(64, 1, 'Rutan Gresik'),
(65, 6, 'RTP Surabaya'),
(66, 2, 'Lapas Madiun Kelas I'),
(67, 4, 'LPP Malang'),
(68, 1, 'Rutan Nganjuk'),
(69, 2, 'Lapas Bojonegoro'),
(70, 2, 'Lapas Tuban'),
(71, 2, 'Lapas Kediri'),
(72, 2, 'Lapas Jember'),
(73, 1, 'Rutan Sumenep'),
(74, 7, 'Ponpes Azzahir'),
(75, 7, 'Ponpes Lirboyo Putra'),
(76, 7, 'Ponpes Al Lathifiyyah II'),
(77, 7, 'Ponpes Albasyariyah Madiun'),
(78, 7, 'Ponpes Bidayatul Hidayah MJK'),
(79, 7, 'Ponpes Al Anwar Jombang'),
(80, 7, 'Ponpes Ar Ridlo Nganjuk'),
(81, 7, 'Ponpes Tarbiyatul Qur\'an'),
(82, 7, 'Ponpes S.A Al Khuzaimah'),
(83, 7, 'Ponpes S.A Ma\'hadul Qur\'an'),
(84, 7, 'Ponpes Lirboyo PI'),
(85, 7, 'Ponpes Albadrul Falah Putri'),
(86, 7, 'Ponpes Darussalam Blokagung'),
(87, 1, 'Rutan Ponorogo'),
(88, 7, 'Ponpes Nurussalam Blitar'),
(89, 7, 'Ponpes Al Falah Putra'),
(90, 2, 'Lapas Sidoarjo'),
(91, 7, 'Ponpes Darussa\'adah Lirboyo Kediri'),
(92, 7, 'Ponpes Darussalam Mekar Agung'),
(93, 7, 'Ponpes Al Falah Ploso Pusat'),
(94, 7, 'Ponpes Al Falah Putra II (Umum)'),
(95, 1, 'Rutan Bangkalan'),
(96, 7, 'Ponpes Termas'),
(97, 2, 'Lapas Pasuruan'),
(98, 7, 'Ponpes Al Badrul Falah Putra'),
(99, 1, 'Rutan Surabaya/Medaaeng'),
(100, 7, 'Ponpes Al Falah Putra Induk II'),
(101, 2, 'Lapas Tasikmalaya'),
(102, 1, 'Rutan Cirebon'),
(103, 3, 'LPN Cirebon'),
(104, 1, 'Rutan Bandung'),
(105, 2, 'Lapas Ciamis'),
(106, 2, 'Lapas Karawang'),
(107, 2, 'Lapas Bekasi'),
(108, 1, 'Rutan Garut'),
(109, 2, 'Lapas Garut'),
(110, 2, 'Lapas Sumedang'),
(111, 2, 'Lapas Banceuy'),
(112, 6, 'RTP Bandung'),
(113, 2, 'Lapas Majalengka'),
(114, 2, 'Lapas Kelas IIA Subang'),
(115, 2, 'Lapas Purwakarta'),
(116, 2, 'Lapas Kuningan'),
(117, 2, 'Lapas Indramayu'),
(118, 2, 'Lapas Bogor'),
(119, 2, 'Lapas Cirebon'),
(120, 5, 'LPKA Bandung'),
(121, 2, 'Lapas Cikarang'),
(122, 1, 'Rutan Tangerang'),
(123, 1, 'Rutan Serang'),
(124, 2, 'Lapas Cilegon'),
(125, 2, 'Lapas Serang'),
(126, 2, 'Lapas Tangerang'),
(127, 2, 'Lapas Cebongan / Sleman'),
(128, 1, 'R Bantul'),
(129, 2, 'Lapas Wonosari'),
(130, 5, 'LPKA Wonosari'),
(131, 1, 'Rutan Wirogunan'),
(132, 4, 'LPP Yogyakarta'),
(133, 3, 'LPN Yogyakarta'),
(134, 2, 'Lapas Wirogunan'),
(135, 1, 'Rutan Negara'),
(136, 2, 'Lapas Singaraja'),
(137, 4, 'LPP Kerobokan'),
(138, 5, 'LPKA Karangasem'),
(139, 1, 'Rutan Gianyar'),
(140, 3, 'LPN Bangli'),
(141, 1, 'Rutan Bangli'),
(142, 2, 'Lapas Kerobokan'),
(143, 2, 'Lapas Tabanan'),
(144, 1, 'Rutan Prabumulih'),
(145, 2, 'Lapas Kayu Agung'),
(146, 9, 'Software Aji');

-- Lokasi tambahan yang dipakai paket lama tetapi tidak ada di db_lokasi.sql
INSERT INTO `lokasi` (`id_kategori`, `nama_lokasi`) VALUES
(2, 'Lapas Kota Agung'),
(7, 'PP Mawaridusalam'),
(1, 'Rutan Menggala');

CREATE TABLE `alat` (
  `id_alat` int(11) NOT NULL AUTO_INCREMENT,
  `nama_alat` varchar(100) NOT NULL,
  PRIMARY KEY (`id_alat`),
  UNIQUE KEY `uk_nama_alat` (`nama_alat`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `users` (
  `id_user` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `role` enum('hardware','cs','visit') NOT NULL,
  `password_hash` varchar(100) NOT NULL,
  PRIMARY KEY (`id_user`),
  UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `paket` (
  `id_paket` int(11) NOT NULL AUTO_INCREMENT,
  `id_lokasi` int(11) NOT NULL,
  `tanggal` date NOT NULL,
  `kendala` varchar(255) NOT NULL,
  `keterangan` varchar(255) NOT NULL DEFAULT '',
  `resi` varchar(60) NOT NULL DEFAULT '',
  `ekspedisi` varchar(30) NOT NULL DEFAULT '',
  `barang` text NOT NULL,
  `status` enum('urgent','segera','terkirim','belum','selesai','dari_lokasi') NOT NULL DEFAULT 'urgent',
  `dibuat_oleh` varchar(50) NOT NULL DEFAULT '',
  `diubah_oleh` varchar(50) NOT NULL DEFAULT '',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_paket`),
  KEY `idx_tanggal` (`tanggal`),
  KEY `idx_status` (`status`),
  KEY `idx_lokasi` (`id_lokasi`),
  CONSTRAINT `fk_paket_lokasi` FOREIGN KEY (`id_lokasi`) REFERENCES `lokasi` (`id_lokasi`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `alat` (`nama_alat`) VALUES
('unit jasvicall'),('casing'),('hp'),('charger hp'),('cas printer'),('casing adaptor printer'),
('gagang'),('spiral'),('kartu telkomsel'),('kunci cadangan'),('paket printer'),('hp kasir');

-- Data awal dari spreadsheet "Data Keluar Masuk Paket Perbaikan Alat" (Januari 2026)
INSERT INTO `paket` (`id_lokasi`,`tanggal`,`kendala`,`keterangan`,`resi`,`ekspedisi`,`barang`,`status`,`dibuat_oleh`,`diubah_oleh`) VALUES
((SELECT id_lokasi FROM lokasi WHERE nama_lokasi='Lapas Sragen'),'2026-01-02','hp rusak pin ke lock software','kirim balik','602880000707025','JNE','1 unit jasvicall tanpa gagang','belum','Hardware','Hardware'),
((SELECT id_lokasi FROM lokasi WHERE nama_lokasi='LPN Yogyakarta'),'2026-01-02','tombol casing dan pin ke lock','kirim balik','602880000554425','JNE','1 unit jasvicall tanpa gagang','belum','Hardware','Hardware'),
((SELECT id_lokasi FROM lokasi WHERE nama_lokasi='LPKA Wonosari'),'2026-01-08','cas printer rusak','kirim 1 cas printer','JD0528685827','J&T','1 cas printer','belum','Hardware','Hardware'),
((SELECT id_lokasi FROM lokasi WHERE nama_lokasi='Lapas Brebes'),'2026-01-09','casing rusak, dan cas printer rusak','kirim 1 cas printer','602880001010025','JNE','1 casing adaptor printer','belum','Hardware','Hardware'),
((SELECT id_lokasi FROM lokasi WHERE nama_lokasi='Lapas Kota Agung'),'2026-01-13','hp tidak bisa di cas','kirim balik','602880000076325','JNE','1 casing 1 hp','belum','Hardware','Hardware'),
((SELECT id_lokasi FROM lokasi WHERE nama_lokasi='LPN Yogyakarta'),'2026-01-13','-','kirim kunci cadangan','JD0530152668','J&T','kunci cadangan','belum','Hardware','Hardware'),
((SELECT id_lokasi FROM lokasi WHERE nama_lokasi='Lapas Lamongan'),'2026-01-15','wa tidak bisa di remot','kirim balik','602880000073625','JNE','','selesai','Hardware','Hardware'),
((SELECT id_lokasi FROM lokasi WHERE nama_lokasi='Rutan Bangil'),'2026-01-15','pin tidak bisa dibuka','kirim balik','602880000725825','JNE','1 hp','belum','Hardware','Hardware'),
((SELECT id_lokasi FROM lokasi WHERE nama_lokasi='PP Mawaridusalam'),'2026-01-21','1 charger rusak','kirim 1 charger hp','JD0531983551','J&T','1 charger hp','belum','Hardware','Hardware'),
((SELECT id_lokasi FROM lokasi WHERE nama_lokasi='Lapas Bojonegoro'),'2026-01-20','rusak','kirim gagang 3, spiral 6','JD0531720858','J&T','gagang 3, spiral 6','belum','Hardware','Hardware'),
((SELECT id_lokasi FROM lokasi WHERE nama_lokasi='Lapas Wirogunan'),'2026-01-20','casing dan gagang rusak','kirim 1 casing, gagang 5','JD0531769775','J&T','1 casing, gagang 5','belum','Hardware','Hardware'),
((SELECT id_lokasi FROM lokasi WHERE nama_lokasi='LPN Purwokerto'),'2026-01-23','pergantian kartu indosat ke tsel','kirim 3 kartu telkomsel','JD0532139498','J&T','3 kartu telkomsel','belum','Hardware','Hardware'),
((SELECT id_lokasi FROM lokasi WHERE nama_lokasi='Rutan Menggala'),'2026-01-24','susah untuk prin voucher','kirim 1 paket printer dan 1 hp kasir','602880000778425','JNE','1 paket printer dan hp kasir','belum','Hardware','Hardware');

-- Akun login (users) dibuat otomatis oleh server.js saat pertama kali dijalankan.
