const express = require('express');
const router = express.Router();
const {
  getGalangDanaList,
  getGalangDanaById,
  createGalangDana,
  tambahDonasi,
  updateStatusGalangDana,
} = require('../controllers/galangDanaController');
const { protect, requirePengurus } = require('../middlewares/authMiddleware');

// Public can view campaigns
router.get('/', getGalangDanaList);
router.get('/:id', getGalangDanaById);

// Donasi & creation requires login
router.post('/', protect, requirePengurus('galangdana'), createGalangDana);
router.post('/:id/donasi', protect, tambahDonasi);
router.put('/:id/status', protect, requirePengurus('galangdana'), updateStatusGalangDana);

module.exports = router;
