const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const MENU_KEYS = [
  'dashboard',
  'surat',
  'kas',
  'galangdana',
  'ronda',
  'kegiatan',
  'arisan',
  'warga',
  'pason',
  'jekon',
  'logaktivitas',
  'persetujuan',
  'wilayah',
  'pengaturan',
  'profil',
];

const DEFAULT_MENUS = {
  admin: [...MENU_KEYS],
  rw: [
    'dashboard',
    'surat',
    'kas',
    'galangdana',
    'ronda',
    'kegiatan',
    'arisan',
    'warga',
    'pason',
    'jekon',
    'logaktivitas',
    'persetujuan',
    'profil',
  ],
  rt: [
    'dashboard',
    'surat',
    'kas',
    'galangdana',
    'ronda',
    'kegiatan',
    'arisan',
    'warga',
    'pason',
    'jekon',
    'logaktivitas',
    'persetujuan',
    'profil',
  ],
  sekretaris: [
    'dashboard',
    'surat',
    'kas',
    'galangdana',
    'ronda',
    'kegiatan',
    'arisan',
    'warga',
    'pason',
    'jekon',
    'profil',
  ],
  warga: [
    'dashboard', 'surat', 'kas', 'galangdana', 'ronda', 'kegiatan',
    'arisan', 'warga', 'pason', 'jekon', 'profil',
  ],
};

const RolePermission = sequelize.define(
  'RolePermission',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    role: {
      type: DataTypes.ENUM('admin', 'rw', 'rt', 'sekretaris', 'warga'),
      allowNull: false,
      unique: true,
    },
    menus: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
  },
  {
    tableName: 'role_permissions',
    timestamps: true,
  }
);

RolePermission.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  values._id = values.id;
  return values;
};

// Ambil daftar menu untuk sebuah role (admin selalu semua menu)
RolePermission.getMenusForRole = async function (role) {
  if (role === 'admin') return [...MENU_KEYS];
  try {
    const doc = await this.findOne({ where: { role } });
    if (doc && doc.menus !== undefined && doc.menus !== null) {
      let parsed = doc.menus;
      if (typeof parsed === 'string') {
        try {
          parsed = JSON.parse(parsed);
        } catch (e) {
          parsed = [];
        }
      }
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    // Database query fallback
  }
  return DEFAULT_MENUS[role] || [];
};

module.exports = RolePermission;
module.exports.MENU_KEYS = MENU_KEYS;
module.exports.DEFAULT_MENUS = DEFAULT_MENUS;
