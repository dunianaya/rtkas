const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Kegiatan = sequelize.define(
  'Kegiatan',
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
      allowNull: false,
    },
    tanggal: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    waktu: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    lokasi: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    deskripsi: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('akan_datang', 'berlangsung', 'selesai', 'dibatalkan'),
      defaultValue: 'akan_datang',
    },
    penanggungJawabId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    pesertaHadir: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
  },
  {
    tableName: 'kegiatans',
    timestamps: true,
  }
);

Kegiatan.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  return values;
};

Kegiatan.findById = function (id, options) {
  return this.findByPk(id, options);
};

Kegiatan.findByIdAndDelete = async function (id) {
  const item = await this.findByPk(id);
  if (item) await item.destroy();
  return item;
};

module.exports = Kegiatan;
