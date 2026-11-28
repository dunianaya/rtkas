const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Arisan = sequelize.define(
  'Arisan',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    namaArisan: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    nominalIuran: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      validate: {
        min: 10000,
      },
    },
    periode: {
      type: DataTypes.ENUM('mingguan', 'bulanan'),
      defaultValue: 'bulanan',
    },
    putaranKe: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },
    peserta: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    riwayatPemenang: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    status: {
      type: DataTypes.ENUM('aktif', 'selesai'),
      defaultValue: 'aktif',
    },
    dikelolaOlehId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: 'arisans',
    timestamps: true,
  }
);

Arisan.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  return values;
};

Arisan.findById = function (id, options) {
  return this.findByPk(id, options);
};

Arisan.findByIdAndDelete = async function (id) {
  const item = await this.findByPk(id);
  if (item) await item.destroy();
  return item;
};

module.exports = Arisan;
