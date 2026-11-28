const express = require('express');
const router = express.Router();
const { register, login, getProfile, updateProfile, changePassword, getPendingAccounts, approveAccount, rejectAccount } = require('../controllers/authController');
const { protect, requireRoles } = require('../middlewares/authMiddleware');

// Publik: pendaftaran mandiri selalu role 'warga' + status 'pending' (perlu persetujuan)
router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, changePassword);

// Persetujuan akun baru: khusus Super Admin & RT
router.get('/pending', protect, requireRoles('admin', 'rt'), getPendingAccounts);
router.put('/:id/approve', protect, requireRoles('admin', 'rt'), approveAccount);
router.put('/:id/reject', protect, requireRoles('admin', 'rt'), rejectAccount);

module.exports = router;
