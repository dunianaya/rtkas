const { Sequelize } = require('sequelize');

let sequelize;

if (process.env.MYSQL_URI || process.env.DATABASE_URL) {
  sequelize = new Sequelize(process.env.MYSQL_URI || process.env.DATABASE_URL, {
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  });
} else {
  sequelize = new Sequelize(
    process.env.DB_NAME || 'rtkas_db',
    process.env.DB_USER || 'root',
    process.env.DB_PASS || process.env.DB_PASSWORD || '',
    {
      host: process.env.DB_HOST || '127.0.0.1',
      port: process.env.DB_PORT || 3306,
      dialect: 'mysql',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
    }
  );
}

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log(`[MYSQL] Berhasil terhubung ke database MySQL: ${process.env.DB_NAME || 'rtkas_db'}@${process.env.DB_HOST || '127.0.0.1'}`);

    // Import semua model dan asosiasi agar disinkronkan ke database
    require('../models');

    // Auto-create / alter tabel jika belum sesuai
    await sequelize.sync({ alter: true });
    console.log('[MYSQL] Skema tabel database berhasil disinkronkan.');
  } catch (error) {
    console.error('\n❌ [MYSQL ERROR] Gagal terhubung ke MySQL:', error.message);
    console.error('👉 Pastikan service MySQL/MariaDB sudah aktif.');
    console.error('👉 Di cPanel: buat database dan user di menu "MySQL Databases" lalu isi ke .env.\n');
    throw error;
  }
};

module.exports = connectDB;
module.exports.sequelize = sequelize;
