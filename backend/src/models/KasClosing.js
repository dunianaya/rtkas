const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const KasClosing = sequelize.define(
  'KasClosing',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    bulan: {
      type: DataTypes.INTEGER, // 1 - 12
      allowNull: false,
      validate: { min: 1, max: 12 },
    },
    tahun: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    rt: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: '001',
    },
    totalMasuk: {
      type: DataTypes.DOUBLE,
      defaultValue: 0,
    },
    totalKeluar: {
      type: DataTypes.DOUBLE,
      defaultValue: 0,
    },
    saldoAkhir: {
      type: DataTypes.DOUBLE,
      defaultValue: 0,
    },
    tanggalClosing: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    catatan: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    dicatatOlehId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: 'kas_closings',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['bulan', 'tahun', 'rt'],
      },
    ],
  }
);

KasClosing.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  return values;
};

module.exports = KasClosing;

