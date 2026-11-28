const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const ActivityLog = sequelize.define(
  'ActivityLog',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    namaUser: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: 'Sistem / Anonim',
    },
    role: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: 'warga',
    },
    rt: {
      type: DataTypes.STRING(10),
      allowNull: true,
      defaultValue: '-',
    },
    action: {
      type: DataTypes.STRING(50), // 'CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'APPROVE', 'REJECT', 'CLOSING', 'SOS'
      allowNull: false,
    },
    module: {
      type: DataTypes.STRING(100), // 'Warga', 'Kas', 'Surat', 'Template Surat', 'Kegiatan', 'Galang Dana', 'Arisan', 'Ronda', 'Pas-On', 'Jek-On', 'Autentikasi'
      allowNull: false,
    },
    recordId: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    detail: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    ipAddress: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
  },
  {
    tableName: 'activity_logs',
    timestamps: true,
  }
);

ActivityLog.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  return values;
};

module.exports = ActivityLog;

