const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Desa = sequelize.define(
  'Desa',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    kodeDesa: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: '1',
    },
    namaDesa: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'Kelurahan Maju Jaya',
    },
    kecamatan: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'Kecamatan Sejahtera',
    },
    kabupaten: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'Kota Administrasi Jakarta Selatan',
    },
    provinsi: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'DKI Jakarta',
    },
    alamatSekretariat: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: 'Balai Pertemuan Warga RW 010',
    },
    posKeamanan: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: '0812-3456-7890 (Siaga 24 Jam)',
    },
    daftarRw: {
      type: DataTypes.TEXT, // Disimpan sebagai JSON array: ["010", "011", "012"]
      defaultValue: '["010","011","012"]',
    },
    daftarRt: {
      type: DataTypes.TEXT, // Disimpan sebagai JSON object: {"010":["001","002","003"],"011":["001","002"]}
      defaultValue: '{"010":["001","002","003","004","005","006"],"011":["001","002","003"]}',
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: 'desas',
    timestamps: true,
  }
);

Desa.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  try {
    values.rwList = typeof values.daftarRw === 'string' ? JSON.parse(values.daftarRw) : values.daftarRw;
  } catch (e) {
    values.rwList = ['010'];
  }
  try {
    values.rtMap = typeof values.daftarRt === 'string' ? JSON.parse(values.daftarRt) : values.daftarRt;
  } catch (e) {
    values.rtMap = { '010': ['001', '002', '003'] };
  }
  return values;
};

module.exports = Desa;

