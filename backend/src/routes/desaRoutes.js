const express = require('express');
const router = express.Router();
const {
  getAllDesa,
  getDesaById,
  createDesa,
  updateDesa,
  deleteDesa,
} = require('../controllers/desaController');
const { protect, requireRoles } = require('../middlewares/authMiddleware');

// Endpoint publik: bisa dibaca untuk Landing Page, Register, Login, Header
router.get('/', getAllDesa);
router.get('/:id', getDesaById);

// Endpoint manajemen: Hanya Super Admin yang memiliki wewenang CRUD Desa & Wilayah
router.post('/', protect, requireRoles('admin'), createDesa);
router.put('/:id', protect, requireRoles('admin'), updateDesa);
router.delete('/:id', protect, requireRoles('admin'), deleteDesa);

module.exports = router;

