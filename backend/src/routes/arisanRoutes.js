const express = require('express');
const router = express.Router();
const {
  getArisanList,
  createArisan,
  tambahPesertaArisan,
  kocokArisan,
  deleteArisan,
} = require('../controllers/arisanController');
const { protect, requireRoles } = require('../middlewares/authMiddleware');

// Arisan dikelola Super Admin & RT
router.get('/', getArisanList);
router.post('/', protect, requireRoles('admin', 'rt'), createArisan);
router.post('/:id/peserta', protect, requireRoles('admin', 'rt'), tambahPesertaArisan);
router.post('/:id/kocok', protect, requireRoles('admin', 'rt'), kocokArisan);
router.delete('/:id', protect, requireRoles('admin', 'rt'), deleteArisan);

module.exports = router;
