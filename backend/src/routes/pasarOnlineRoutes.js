const express = require('express');
const router = express.Router();
const {
  getProdukList,
  getProdukById,
  createProduk,
  updateProduk,
  deleteProduk,
} = require('../controllers/pasarOnlineController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/', getProdukList);
router.get('/:id', getProdukById);
router.post('/', createProduk);
router.put('/:id', updateProduk);
router.delete('/:id', deleteProduk);

module.exports = router;

