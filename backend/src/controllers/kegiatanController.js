const { Kegiatan, User } = require('../models');

const populateKegiatanPeserta = async (kegiatanList) => {
  const users = await User.findAll({
    attributes: ['id', 'nama', 'blokRumah'],
  });
  const userMap = new Map(users.map((u) => [String(u.id), u]));

  return kegiatanList.map((k) => {
    const json = k.toJSON ? k.toJSON() : Object.assign({}, k);
    if (Array.isArray(json.pesertaHadir)) {
      json.pesertaHadir = json.pesertaHadir.map((item) => {
        const id = typeof item === 'object' && item !== null ? (item.id || item._id) : item;
        return userMap.get(String(id)) || item;
      });
    }
    return json;
  });
};

// GET /api/kegiatan
const getKegiatanList = async (req, res) => {
  try {
    const list = await Kegiatan.findAll({
      include: [
        {
          model: User,
          as: 'penanggungJawab',
          attributes: ['id', 'nama', 'role', 'noHp'],
        },
      ],
      order: [['tanggal', 'ASC']],
    });

    const populated = await populateKegiatanPeserta(list);
    res.json({ success: true, count: populated.length, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/kegiatan (Admin)
const createKegiatan = async (req, res) => {
  try {
    const { judul, kategori, tanggal, waktu, lokasi, deskripsi } = req.body;

    const kegiatan = await Kegiatan.create({
      judul,
      kategori,
      tanggal,
      waktu,
      lokasi,
      deskripsi,
      penanggungJawabId: req.user.id || req.user._id,
      pesertaHadir: [],
    });

    const populated = await Kegiatan.findByPk(kegiatan.id, {
      include: [
        {
          model: User,
          as: 'penanggungJawab',
          attributes: ['id', 'nama', 'role'],
        },
      ],
    });

    res.status(201).json({ success: true, message: 'Kegiatan baru berhasil dijadwalkan', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/kegiatan/:id/rsvp (Warga/Admin konfirmasi kehadiran)
const toggleRsvpKegiatan = async (req, res) => {
  try {
    const kegiatan = await Kegiatan.findByPk(req.params.id);
    if (!kegiatan) {
      return res.status(404).json({ success: false, message: 'Kegiatan tidak ditemukan' });
    }

    const userId = Number(req.user.id || req.user._id);
    const currentPeserta = Array.isArray(kegiatan.pesertaHadir) ? [...kegiatan.pesertaHadir] : [];

    const isAttending = currentPeserta.some((id) => {
      const parsedId = typeof id === 'object' && id !== null ? (id.id || id._id) : id;
      return String(parsedId) === String(userId);
    });

    if (isAttending) {
      kegiatan.pesertaHadir = currentPeserta.filter((id) => {
        const parsedId = typeof id === 'object' && id !== null ? (id.id || id._id) : id;
        return String(parsedId) !== String(userId);
      });
    } else {
      kegiatan.pesertaHadir = [...currentPeserta, userId];
    }

    await kegiatan.save();

    const populated = await Kegiatan.findByPk(kegiatan.id, {
      include: [
        {
          model: User,
          as: 'penanggungJawab',
          attributes: ['id', 'nama', 'role'],
        },
      ],
    });

    const [formatted] = await populateKegiatanPeserta([populated]);

    res.json({
      success: true,
      message: isAttending ? 'Kehadiran dibatalkan' : 'Konfirmasi kehadiran berhasil dicatat!',
      isAttending: !isAttending,
      data: formatted,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/kegiatan/:id (Admin)
const updateKegiatan = async (req, res) => {
  try {
    const { judul, kategori, tanggal, waktu, lokasi, deskripsi, status } = req.body;

    const kegiatan = await Kegiatan.findByPk(req.params.id);
    if (!kegiatan) {
      return res.status(404).json({ success: false, message: 'Kegiatan tidak ditemukan' });
    }

    if (judul) kegiatan.judul = judul;
    if (kategori) kegiatan.kategori = kategori;
    if (tanggal) kegiatan.tanggal = tanggal;
    if (waktu) kegiatan.waktu = waktu;
    if (lokasi) kegiatan.lokasi = lokasi;
    if (deskripsi) kegiatan.deskripsi = deskripsi;
    if (status) kegiatan.status = status;

    await kegiatan.save();
    res.json({ success: true, message: 'Kegiatan berhasil diperbarui', data: kegiatan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/kegiatan/:id (Admin)
const deleteKegiatan = async (req, res) => {
  try {
    const kegiatan = await Kegiatan.findByPk(req.params.id);
    if (!kegiatan) {
      return res.status(404).json({ success: false, message: 'Kegiatan tidak ditemukan' });
    }

    await kegiatan.destroy();
    res.json({ success: true, message: 'Kegiatan berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getKegiatanList,
  createKegiatan,
  toggleRsvpKegiatan,
  updateKegiatan,
  deleteKegiatan,
};
