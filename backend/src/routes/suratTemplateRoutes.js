const express = require('express');
const router = express.Router();
const {
  getSuratTemplates,
  getSuratTemplateById,
  createSuratTemplate,
  updateSuratTemplate,
  deleteSuratTemplate,
} = require('../controllers/suratTemplateController');
const { protect, requireRoles } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/', getSuratTemplates);
router.get('/:id', getSuratTemplateById);

// Kelola template surat: khusus Admin, RW, RT
router.post('/', requireRoles('admin', 'rw', 'rt'), createSuratTemplate);
router.put('/:id', requireRoles('admin', 'rw', 'rt'), updateSuratTemplate);
router.delete('/:id', requireRoles('admin', 'rw', 'rt'), deleteSuratTemplate);

module.exports = router;

