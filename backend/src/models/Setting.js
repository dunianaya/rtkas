const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Setting = sequelize.define(
  'Setting',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    key: {
      type: DataTypes.STRING(50),
      defaultValue: 'app',
      unique: true,
    },
    judulSingkat: {
      type: DataTypes.STRING(60),
      allowNull: false,
      defaultValue: 'SIM RT/RW',
    },
    judulPanjang: {
      type: DataTypes.STRING(120),
      allowNull: false,
      defaultValue: 'Sistem Pelayanan Mandiri Warga RT / RW',
    },
    judulBrowser: {
      type: DataTypes.STRING(120),
      allowNull: false,
      defaultValue: 'SIM RT/RW - Sistem Pelayanan Mandiri Warga',
    },
  },
  {
    tableName: 'settings',
    timestamps: true,
  }
);

Setting.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  return values;
};

// Ambil (atau buat sekali) dokumen pengaturan singleton
Setting.getSingleton = async function () {
  let [doc] = await this.findOrCreate({
    where: { key: 'app' },
    defaults: {
      key: 'app',
      judulSingkat: 'SIM RT/RW',
      judulPanjang: 'Sistem Pelayanan Mandiri Warga RT / RW',
      judulBrowser: 'SIM RT/RW - Sistem Pelayanan Mandiri Warga',
    },
  });
  return doc;
};

module.exports = Setting;
