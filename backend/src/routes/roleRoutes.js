const express = require('express');
const router = express.Router();
const { protect, requireRoles } = require('../middlewares/authMiddleware');

const RolePermission = require('../models/RolePermission');
const { MENU_KEYS, DEFAULT_MENUS } = RolePermission;

// GET /api/roles -> seluruh otoritas menu per role (untuk halaman Pengaturan)
// Semua role pengurus boleh membaca otoritasnya sendiri; admin membaca semua.
router.get('/', protect, async (req, res) => {
  try {
    const roles = ['admin', 'rw', 'rt', 'sekretaris', 'warga'];
    const result = {};
    for (const r of roles) {
      // Super admin membaca semua role; role lain hanya membaca rolenya sendiri
      if (req.user && req.user.role === 'admin') {
        result[r] = await RolePermission.getMenusForRole(r);
      } else if (req.user && r === req.user.role) {
        result[r] = await RolePermission.getMenusForRole(r);
      }
    }
    res.json({
      success: true,
      data: result,
      menuKeys: MENU_KEYS,
      defaults: DEFAULT_MENUS,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/roles/:role -> ubah otoritas menu sebuah role (khusus Super Admin)
router.put('/:role', protect, requireRoles('admin'), async (req, res) => {
  try {
    const { role } = req.params;
    const { menus } = req.body;

    if (!['admin', 'rw', 'rt', 'sekretaris', 'warga'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role tidak dikenal' });
    }
    if (!Array.isArray(menus)) {
      return res.status(400).json({ success: false, message: 'Field menus harus berupa array' });
    }

    // Validasi: hanya kunci menu yang dikenal
    const clean = menus.filter((m) => MENU_KEYS.includes(m));
    if (role === 'admin') {
      // Super admin tidak bisa dikurangi otoritasnya
      return res.status(400).json({ success: false, message: 'Otoritas Super Admin selalu semua menu dan tidak bisa diubah' });
    }

    let [doc] = await RolePermission.findOrCreate({
      where: { role },
      defaults: { role, menus: clean },
    });
    doc.menus = clean;
    await doc.save();

    res.json({ success: true, message: `Otoritas menu role ${role} berhasil disimpan`, data: doc });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
