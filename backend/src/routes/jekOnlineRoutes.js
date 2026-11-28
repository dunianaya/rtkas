const express = require('express');
const router = express.Router();
const {
  getDriverList,
  registerDriver,
  updateDriverStatus,
  deleteDriver,
} = require('../controllers/jekOnlineController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/', getDriverList);
router.post('/', registerDriver);
router.put('/status', updateDriverStatus);
router.delete('/:id', deleteDriver);

module.exports = router;

