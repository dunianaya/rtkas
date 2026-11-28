const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Ronda = sequelize.define(
  'Ronda',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    hari: {
      type: DataTypes.ENUM('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'),
      allowNull: false,
    },
    namaRegu: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    koordinatorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    anggota: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    jamMulai: {
      type: DataTypes.STRING(20),
      defaultValue: '22:00',
    },
    jamSelesai: {
      type: DataTypes.STRING(20),
      defaultValue: '04:00',
    },
    lokasiPos: {
      type: DataTypes.STRING(255),
      defaultValue: 'Pos Keamanan Utama RT 001',
    },
    catatan: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    statusAktif: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: 'rondas',
    timestamps: true,
  }
);

Ronda.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  return values;
};

Ronda.findById = function (id, options) {
  return this.findByPk(id, options);
};

Ronda.findByIdAndDelete = async function (id) {
  const item = await this.findByPk(id);
  if (item) await item.destroy();
  return item;
};

module.exports = Ronda;
