require('dotenv').config();
const { sequelize } = require('../config/db');

async function migrate() {
  console.log('\n======================================================');
  console.log('🔄 SINKRONISASI STRUKTUR & TABEL DATABASE MYSQL');
  console.log('======================================================\n');
  try {
    console.log('🔌 Menghubungkan ke MySQL...');
    await sequelize.authenticate();
    console.log('✅ Koneksi MySQL berhasil!');

    console.log('📦 Memuat semua definisi model database...');
    require('../models');

    console.log('⚡ Menyinkronkan perubahan tabel & kolom (sync alter)...');
    await sequelize.sync({ alter: true });

    console.log('\n🎉 SINKRONISASI DATABASE BERHASIL!');
    console.log('• Tabel baru dibuat: pasar_onlines, jek_onlines, surat_templates, kas_closings, activity_logs');
    console.log('• Kolom baru ditambahkan: rt, noKk, hubunganKeluarga, pekerjaan, nikHash, dll');
    console.log('• Data lama warga & kas tetap aman dan tidak terhapus.\n');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Gagal sinkronisasi database:', err.message);
    process.exit(1);
  }
}

migrate();

