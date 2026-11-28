const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../config/db');
const { encrypt, decrypt, hashIndex } = require('../utils/cryptoHelper');

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    nama: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Nama lengkap wajib diisi' },
      },
    },
    nik: {
      type: DataTypes.STRING(255),
      allowNull: false,
      get() {
        const raw = this.getDataValue('nik');
        return decrypt(raw);
      },
    },
    nikHash: {
      type: DataTypes.STRING(128),
      allowNull: true,
    },
    noKk: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: null,
      get() {
        const raw = this.getDataValue('noKk');
        return decrypt(raw);
      },
    },
    hubunganKeluarga: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: 'Kepala Keluarga', // 'Kepala Keluarga', 'Istri', 'Anak', 'Orang Tua', 'Famili Lain'
    },
    pekerjaan: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: '-',
    },
    noHp: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: null,
      get() {
        const raw = this.getDataValue('noHp');
        return decrypt(raw);
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: { args: [6, 255], msg: 'Password minimal 6 karakter' },
      },
    },
    role: {
      type: DataTypes.ENUM('admin', 'rw', 'rt', 'sekretaris', 'warga'),
      defaultValue: 'warga',
    },
    statusAkun: {
      type: DataTypes.ENUM('pending', 'aktif', 'ditolak'),
      defaultValue: 'aktif',
    },
    dibuatOlehId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
    },
    blokRumah: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Alamat blok/nomor rumah wajib diisi' },
      },
    },
    rt: {
      type: DataTypes.STRING(10),
      defaultValue: '001',
    },
    rw: {
      type: DataTypes.STRING(10),
      defaultValue: '010',
    },
    statusKependudukan: {
      type: DataTypes.ENUM('tetap', 'kontrak', 'kost'),
      defaultValue: 'tetap',
    },
    isEmergencyContact: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    statusAktif: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: 'users',
    timestamps: true,
    hooks: {
      beforeSave: async (user) => {
        if (user.changed('password')) {
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(user.password, salt);
        }

        // Simpan hash untuk pencarian NIK yang efisien
        const rawNik = user.getDataValue('nik');
        if (rawNik) {
          const cleanNik = decrypt(rawNik);
          user.setDataValue('nikHash', hashIndex(cleanNik));
          user.setDataValue('nik', encrypt(cleanNik));
        }

        const rawNoKk = user.getDataValue('noKk');
        if (rawNoKk) {
          const cleanNoKk = decrypt(rawNoKk);
          user.setDataValue('noKk', encrypt(cleanNoKk));
        }

        const rawNoHp = user.getDataValue('noHp');
        if (rawNoHp) {
          const cleanNoHp = decrypt(rawNoHp);
          user.setDataValue('noHp', encrypt(cleanNoHp));
        }
      },
    },
  }
);

// Method verifikasi password
User.prototype.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Pastikan data sensitif di-decrypt saat output ke JSON
User.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  delete values.password;
  delete values.nikHash;

  // Dekripsi field sensitif jika terenkripsi
  if (values.nik) values.nik = decrypt(values.nik);
  if (values.noKk) values.noKk = decrypt(values.noKk);
  if (values.noHp) values.noHp = decrypt(values.noHp);

  return values;
};

// Helper aliases untuk kompatibilitas
User.findById = function (id, options) {
  return this.findByPk(id, options);
};

User.findByIdAndDelete = async function (id) {
  const item = await this.findByPk(id);
  if (item) await item.destroy();
  return item;
};

module.exports = User;
