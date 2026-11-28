const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const User = require('../models/User');
const { hashIndex } = require('../utils/cryptoHelper');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Dukungan token demo lokal / fallback
      if (token && token.startsWith('demo-token-')) {
        const demoNik = token.replace('demo-token-', '');
        req.user = await User.findOne({
          where: {
            [Op.or]: [{ nik: demoNik }, { nikHash: hashIndex(demoNik) }],
          },
        });
        if (!req.user) {
          req.user = await User.findOne({ order: [['id', 'ASC']] });
        }
        if (req.user) {
          return next();
        }
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecret_rtkas_jwt_key_2026');

      req.user = await User.findByPk(decoded.id);
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'User tidak ditemukan' });
      }

      return next();
    } catch (error) {
      console.error('JWT Error:', error.message);
      return res.status(401).json({ success: false, message: 'Sesi tidak valid atau telah kedaluwarsa' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Akses ditolak, token tidak tersedia' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Akses terlarang: Khusus Pengurus RT' });
  }
};

// Izinkan hanya role tertentu (mis. requireRoles('admin', 'rt'))
const requireRoles = (...roles) => (req, res, next) => {
  if (req.user && roles.includes(req.user.role)) {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Akses terlarang untuk role Anda' });
  }
};

// Izinkan role yang memiliki menu tertentu sesuai otoritas di database
// (koleksi RolePermission). Admin selalu lolos (super admin).
const RolePermission = require('../models/RolePermission');

const requireMenu = (menuKey) => async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Akses ditolak' });
    }
    if (req.user.role === 'admin' || req.user.role === 'rw') return next();
    const menus = await RolePermission.getMenusForRole(req.user.role);
    if (menus.includes(menuKey)) return next();
    res.status(403).json({ success: false, message: 'Role Anda tidak memiliki otoritas menu ini' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Khusus pengurus (admin / rw / rt / sekretaris) yang memiliki menu tertentu.
// Dipakai untuk aksi kelola (buat/ubah/hapus) — role warga selalu ditolak
// meski menu-nya terlihat (mis. galang dana untuk donasi).
const requirePengurus = (menuKey) => async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Akses ditolak' });
    }
    if (req.user.role === 'warga') {
      return res.status(403).json({ success: false, message: 'Aksi kelola khusus pengurus RT / RW / sekretaris' });
    }
    if (req.user.role === 'admin' || req.user.role === 'rw') return next();
    if (!['rt', 'sekretaris'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Akses terlarang untuk role Anda' });
    }
    const menus = await RolePermission.getMenusForRole(req.user.role);
    if (menus.includes(menuKey)) return next();
    res.status(403).json({ success: false, message: 'Role Anda tidak memiliki otoritas menu ini' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { protect, adminOnly, requireRoles, requireMenu, requirePengurus };
