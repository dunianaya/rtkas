const { GalangDana, User } = require('../models');

// GET /api/galang-dana
const getGalangDanaList = async (req, res) => {
  try {
    const list = await GalangDana.findAll({
      include: [
        {
          model: User,
          as: 'dibuatOleh',
          attributes: ['id', 'nama', 'role'],
        },
      ],
      order: [
        ['status', 'ASC'],
        ['createdAt', 'DESC'],
      ],
    });

    res.json({ success: true, count: list.length, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/galang-dana/:id
const getGalangDanaById = async (req, res) => {
  try {
    const item = await GalangDana.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'dibuatOleh',
          attributes: ['id', 'nama', 'role'],
        },
      ],
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Data galang dana tidak ditemukan' });
    }

    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/galang-dana (Admin)
const createGalangDana = async (req, res) => {
  try {
    const { judul, kategori, deskripsi, targetDonasi, penerimaManfaat, tenggatWaktu } = req.body;

    const item = await GalangDana.create({
      judul,
      kategori,
      deskripsi,
      targetDonasi: Number(targetDonasi),
      penerimaManfaat,
      tenggatWaktu: tenggatWaktu || null,
      dibuatOlehId: req.user.id || req.user._id,
      donatur: [],
    });

    res.status(201).json({ success: true, message: 'Program galang bantuan berhasil dibuat', data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/galang-dana/:id/donasi
const tambahDonasi = async (req, res) => {
  try {
    const { jumlah, doa } = req.body;
    const item = await GalangDana.findByPk(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Program galang bantuan tidak ditemukan' });
    }

    if (item.status === 'selesai') {
      return res.status(400).json({ success: false, message: 'Penggalangan dana ini sudah ditutup' });
    }

    const donaturNama = req.user ? req.user.nama : (req.body.nama || 'Warga Dermawan');
    const nominal = Number(jumlah);

    const currentDonatur = Array.isArray(item.donatur) ? [...item.donatur] : [];
    currentDonatur.push({
      _id: `DON-${Date.now()}`,
      id: Date.now(),
      nama: donaturNama,
      jumlah: nominal,
      doa: doa || 'Semoga berkah dan lekas sembuh',
      userId: req.user ? (req.user.id || req.user._id) : null,
      tanggal: new Date(),
    });

    item.donatur = currentDonatur;
    item.terkumpul = Number(item.terkumpul || 0) + nominal;

    await item.save();

    res.json({
      success: true,
      message: 'Terima kasih atas bantuan dan donasi Anda!',
      data: item,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/galang-dana/:id/status (Admin)
const updateStatusGalangDana = async (req, res) => {
  try {
    const { status } = req.body;
    const item = await GalangDana.findByPk(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Data tidak ditemukan' });
    }

    item.status = status;
    await item.save();

    res.json({ success: true, message: `Status galang dana diubah menjadi ${status}`, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getGalangDanaList,
  getGalangDanaById,
  createGalangDana,
  tambahDonasi,
  updateStatusGalangDana,
};
