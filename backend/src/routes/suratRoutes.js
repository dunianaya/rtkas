const express = require('express');
const router = express.Router();
const {
  requestSurat,
  getSuratList,
  approveSurat,
  rejectSurat,
  downloadSuratPDF,
} = require('../controllers/suratController');
const { protect, requireRoles } = require('../middlewares/authMiddleware');

router.use(protect);

router.post('/request', requestSurat);
router.get('/', getSuratList);
// Persetujuan surat: khusus Super Admin & RT
router.put('/:id/approve', requireRoles('admin', 'rt'), approveSurat);
router.put('/:id/reject', requireRoles('admin', 'rt'), rejectSurat);
router.get('/:id/download', downloadSuratPDF);

module.exports = router;
