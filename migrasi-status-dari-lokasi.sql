-- Jalankan SEKALI jika database db_paket sudah terlanjur diimport sebelumnya
-- (phpMyAdmin > pilih db_paket > tab SQL > tempel > Go). Data tidak terhapus.
USE `db_paket`;
ALTER TABLE `paket` MODIFY `status`
  ENUM('urgent','segera','terkirim','belum','selesai','dari_lokasi') NOT NULL DEFAULT 'urgent';
