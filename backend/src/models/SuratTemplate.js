const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const SuratTemplate = sequelize.define(
  'SuratTemplate',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    namaSurat: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Nama surat wajib diisi' },
      },
    },
    kodeSurat: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'SK',
    },
    formatNomor: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: '{NO}/{KODE}/RT{RT}-RW{RW}/{BULAN}/{TAHUN}',
    },
    isiTemplate: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue:
        'Yang bertanda tangan di bawah ini Pengurus RT {RT} / RW {RW}, menerangkan dengan sebenarnya bahwa:\n\nNama: {NAMA}\nNIK: {NIK}\nAlamat: {ALAMAT}\n\nAdalah benar warga kami yang berkelakuan baik dan bermaksud mengurus surat pengantar ini untuk keperluan: {KEPERLUAN}.\n\nDemikian surat pengantar ini dibuat untuk dapat dipergunakan sebagaimana mestinya.',
    },
    persyaratan: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: 'Fotokopi KTP, Fotokopi Kartu Keluarga (KK)',
    },
    rt: {
      type: DataTypes.STRING(10),
      allowNull: true,
      defaultValue: null, // null berarti berlaku untuk semua RT
    },
    aktif: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    dibuatOlehId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    tableName: 'surat_templates',
    timestamps: true,
  }
);

SuratTemplate.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  return values;
};

module.exports = SuratTemplate;

