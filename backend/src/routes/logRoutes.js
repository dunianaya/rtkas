const express = require('express');
const router = express.Router();
const { getActivityLogs } = require('../controllers/logController');
const { protect, requireRoles } = require('../middlewares/authMiddleware');

router.use(protect);

// Hanya Super Admin, RW, dan RT yang dapat memantau log perubahan data
router.get('/', requireRoles('admin', 'rw', 'rt'), getActivityLogs);

module.exports = router;

