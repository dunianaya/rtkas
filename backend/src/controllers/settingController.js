const Setting = require('../models/Setting');

// GET /api/settings -> publik (halaman depan, login, header perlu judul ini)
const getSettings = async (req, res) => {
  try {
    const settings = await Setting.getSingleton();
    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/settings -> khusus pengurus RT (admin)
const updateSettings = async (req, res) => {
  try {
    const { judulSingkat, judulPanjang, judulBrowser } = req.body;

    // Validasi: field yang dikirim tidak boleh kosong
    const updates = {};
    if (judulSingkat !== undefined) updates.judulSingkat = String(judulSingkat).trim();
    if (judulPanjang !== undefined) updates.judulPanjang = String(judulPanjang).trim();
    if (judulBrowser !== undefined) updates.judulBrowser = String(judulBrowser).trim();

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'Tidak ada data yang dikirim' });
    }
    if (Object.values(updates).some((v) => v === '')) {
      return res.status(400).json({ success: false, message: 'Judul aplikasi tidak boleh kosong' });
    }

    const settings = await Setting.getSingleton();
    Object.assign(settings, updates);
    const updated = await settings.save();

    res.json({
      success: true,
      message: 'Pengaturan judul aplikasi berhasil disimpan',
      data: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getSettings, updateSettings };