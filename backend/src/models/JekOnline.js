const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const JekOnline = sequelize.define(
  'JekOnline',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    driverId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    namaDriver: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    noHpWa: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Nomor WhatsApp driver wajib diisi' },
      },
    },
    rt: {
      type: DataTypes.STRING(10),
      defaultValue: '001',
    },
    kendaraan: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: 'Sepeda Motor',
    },
    platNomor: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('standby', 'sibuk', 'offline'),
      defaultValue: 'standby',
    },
    catatan: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: 'Siap melayani antar-jemput warga RT sekitar, belanja ke pasar, dan antar stasiun.',
    },
    foto: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'jek_online',
    timestamps: true,
  }
);

JekOnline.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  return values;
};

module.exports = JekOnline;

