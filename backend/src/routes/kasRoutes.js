const express = require('express');
const router = express.Router();
const {
  getKasSummary,
  createKasTransaksi,
  updateKas,
  deleteKas,
} = require('../controllers/kasController');
const {
  getClosingList,
  executeClosing,
  reopenClosing,
} = require('../controllers/kasClosingController');
const { protect, requireRoles } = require('../middlewares/authMiddleware');

router.use(protect);

// Endpoint Closing Kas
router.get('/closing', getClosingList);
router.post('/closing', requireRoles('admin', 'rw', 'rt'), executeClosing);
router.delete('/closing/:id', requireRoles('admin', 'rw'), reopenClosing);

// Endpoint Transaksi Kas
router.get('/', getKasSummary);
router.post('/', requireRoles('admin', 'rw', 'rt'), createKasTransaksi);
router.put('/:id', requireRoles('admin', 'rw', 'rt'), updateKas);
router.delete('/:id', requireRoles('admin', 'rw', 'rt'), deleteKas);

module.exports = router;
