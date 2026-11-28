const express = require('express');
const router = express.Router();
const {
  getKegiatanList,
  createKegiatan,
  toggleRsvpKegiatan,
  updateKegiatan,
  deleteKegiatan,
} = require('../controllers/kegiatanController');
const { protect, requirePengurus } = require('../middlewares/authMiddleware');

router.get('/', getKegiatanList);
router.post('/', protect, requirePengurus('kegiatan'), createKegiatan);
router.post('/:id/rsvp', protect, toggleRsvpKegiatan);
router.put('/:id', protect, requirePengurus('kegiatan'), updateKegiatan);
router.delete('/:id', protect, requirePengurus('kegiatan'), deleteKegiatan);

module.exports = router;
