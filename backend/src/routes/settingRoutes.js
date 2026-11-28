const express = require('express');
const router = express.Router();
const { getSettings, updateSettings } = require('../controllers/settingController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

// Publik: frontend mengambil judul aplikasi dari sini (tanpa login)
router.get('/', getSettings);
// Khusus pengurus RT: ubah judul aplikasi
router.put('/', protect, adminOnly, updateSettings);

module.exports = router;