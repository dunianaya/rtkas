const express = require('express');
const router = express.Router();
const {
  getRondaList,
  createRonda,
  updateRonda,
  deleteRonda,
} = require('../controllers/rondaController');
const { protect, requirePengurus } = require('../middlewares/authMiddleware');

router.get('/', getRondaList);
router.post('/', protect, requirePengurus('ronda'), createRonda);
router.put('/:id', protect, requirePengurus('ronda'), updateRonda);
router.delete('/:id', protect, requirePengurus('ronda'), deleteRonda);

module.exports = router;
