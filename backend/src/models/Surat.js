const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Surat = sequelize.define(
  'Surat',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    nomorSurat: {
      type: DataTypes.STRING(100),
      unique: true,
      allowNull: true,
    },
    pemohonId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    jenisSurat: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    keperluan: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    keteranganTambahan: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      defaultValue: 'pending',
    },
    disetujuiOlehId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    tanggalDisetujui: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    catatanPengurus: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    pdfPath: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    pdfUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: 'surats',
    timestamps: true,
  }
);

Surat.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  return values;
};

Surat.findById = function (id, options) {
  return this.findByPk(id, options);
};

Surat.findByIdAndDelete = async function (id) {
  const item = await this.findByPk(id);
  if (item) await item.destroy();
  return item;
};

Surat.countDocuments = function (where) {
  return this.count({ where });
};

module.exports = Surat;
