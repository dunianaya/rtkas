const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const PasarOnline = sequelize.define(
  'PasarOnline',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    namaProduk: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Nama produk/jasa wajib diisi' },
      },
    },
    deskripsi: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    harga: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0,
    },
    foto: {
      type: DataTypes.TEXT('long'), // URL gambar atau Base64 foto produk
      allowNull: true,
    },
    kategori: {
      type: DataTypes.STRING(100),
      defaultValue: 'Makanan & Minuman',
    },
    penjualId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    namaPenjual: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    noHpWa: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Nomor WhatsApp penjual wajib diisi' },
      },
    },
    rt: {
      type: DataTypes.STRING(10),
      defaultValue: '001',
    },
    status: {
      type: DataTypes.ENUM('tersedia', 'habis'),
      defaultValue: 'tersedia',
    },
  },
  {
    tableName: 'pasar_online',
    timestamps: true,
  }
);

PasarOnline.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  return values;
};

module.exports = PasarOnline;

