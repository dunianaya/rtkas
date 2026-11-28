const express = require('express');
const router = express.Router();
const {
  getWargaList,
  getWargaById,
  createWarga,
  updateWarga,
  deleteWarga,
} = require('../controllers/wargaController');
const { protect, requireRoles } = require('../middlewares/authMiddleware');

router.use(protect);

// Hak akses: admin, rw, rt, sekretaris bisa mengelola CRUD
const PENGELOLA_WARGA = requireRoles('admin', 'rw', 'rt', 'sekretaris');
const AKSES_WARGA = requireRoles('admin', 'rw', 'rt', 'sekretaris', 'warga');

router.get('/', AKSES_WARGA, getWargaList);
router.get('/:id', AKSES_WARGA, getWargaById);
router.post('/', PENGELOLA_WARGA, createWarga);
router.put('/:id', PENGELOLA_WARGA, updateWarga);
router.delete('/:id', PENGELOLA_WARGA, deleteWarga);

module.exports = router;
