const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Kas = sequelize.define(
  'Kas',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    tipe: {
      type: DataTypes.ENUM('masuk', 'keluar'),
      allowNull: false,
    },
    kategori: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    jumlah: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    deskripsi: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    wargaId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    bulanTahunIuran: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    dicatatOlehId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    tanggal: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    rt: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: '001',
    },
    buktiFoto: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: 'kas',
    timestamps: true,
  }
);

Kas.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  return values;
};

Kas.findById = function (id, options) {
  return this.findByPk(id, options);
};

Kas.findByIdAndDelete = async function (id) {
  const item = await this.findByPk(id);
  if (item) await item.destroy();
  return item;
};

module.exports = Kas;
