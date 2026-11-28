const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const GalangDana = sequelize.define(
  'GalangDana',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    judul: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    kategori: {
      type: DataTypes.STRING(100),
      defaultValue: 'Bantuan Medis / Sakit',
    },
    deskripsi: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    targetDonasi: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      validate: {
        min: 10000,
      },
    },
    terkumpul: {
      type: DataTypes.DOUBLE,
      defaultValue: 0,
    },
    penerimaManfaat: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    tenggatWaktu: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('aktif', 'selesai'),
      defaultValue: 'aktif',
    },
    dibuatOlehId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    donatur: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
  },
  {
    tableName: 'galang_danas',
    timestamps: true,
  }
);

GalangDana.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  return values;
};

GalangDana.findById = function (id, options) {
  return this.findByPk(id, options);
};

GalangDana.findByIdAndDelete = async function (id) {
  const item = await this.findByPk(id);
  if (item) await item.destroy();
  return item;
};

module.exports = GalangDana;
