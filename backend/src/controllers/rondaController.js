const { Ronda, User } = require('../models');

const populateRondaAnggota = async (rondaList) => {
  const users = await User.findAll({
    attributes: ['id', 'nama', 'blokRumah', 'noHp'],
  });
  const userMap = new Map(users.map((u) => [String(u.id), u]));

  return rondaList.map((r) => {
    const json = r.toJSON ? r.toJSON() : Object.assign({}, r);
    if (Array.isArray(json.anggota)) {
      json.anggota = json.anggota.map((item) => {
        const id = typeof item === 'object' && item !== null ? (item.id || item._id) : item;
        return userMap.get(String(id)) || item;
      });
    }
    return json;
  });
};

// GET /api/ronda
const getRondaList = async (req, res) => {
  try {
    const list = await Ronda.findAll({
      include: [
        {
          model: User,
          as: 'koordinator',
          attributes: ['id', 'nama', 'blokRumah', 'noHp'],
        },
      ],
      order: [['createdAt', 'ASC']],
    });

    const populated = await populateRondaAnggota(list);
    res.json({ success: true, count: populated.length, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/ronda (Admin)
const createRonda = async (req, res) => {
  try {
    const { hari, namaRegu, koordinator, anggota, jamMulai, jamSelesai, lokasiPos, catatan } = req.body;

    const ronda = await Ronda.create({
      hari,
      namaRegu,
      koordinatorId: koordinator,
      anggota: anggota || [],
      jamMulai: jamMulai || '22:00',
      jamSelesai: jamSelesai || '04:00',
      lokasiPos: lokasiPos || 'Pos Keamanan Utama RT 001',
      catatan,
    });

    const populated = await Ronda.findByPk(ronda.id, {
      include: [
        {
          model: User,
          as: 'koordinator',
          attributes: ['id', 'nama', 'blokRumah', 'noHp'],
        },
      ],
    });

    const [formatted] = await populateRondaAnggota([populated]);
    res.status(201).json({ success: true, message: 'Jadwal ronda berhasil ditambahkan', data: formatted });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/ronda/:id (Admin)
const updateRonda = async (req, res) => {
  try {
    const { hari, namaRegu, koordinator, anggota, jamMulai, jamSelesai, lokasiPos, catatan } = req.body;

    const ronda = await Ronda.findByPk(req.params.id);
    if (!ronda) {
      return res.status(404).json({ success: false, message: 'Jadwal ronda tidak ditemukan' });
    }

    if (hari) ronda.hari = hari;
    if (namaRegu) ronda.namaRegu = namaRegu;
    if (koordinator) ronda.koordinatorId = koordinator;
    if (anggota) ronda.anggota = anggota;
    if (jamMulai) ronda.jamMulai = jamMulai;
    if (jamSelesai) ronda.jamSelesai = jamSelesai;
    if (lokasiPos) ronda.lokasiPos = lokasiPos;
    if (catatan !== undefined) ronda.catatan = catatan;

    await ronda.save();

    const populated = await Ronda.findByPk(ronda.id, {
      include: [
        {
          model: User,
          as: 'koordinator',
          attributes: ['id', 'nama', 'blokRumah', 'noHp'],
        },
      ],
    });

    const [formatted] = await populateRondaAnggota([populated]);
    res.json({ success: true, message: 'Jadwal ronda berhasil diperbarui', data: formatted });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/ronda/:id (Admin)
const deleteRonda = async (req, res) => {
  try {
    const ronda = await Ronda.findByPk(req.params.id);
    if (!ronda) {
      return res.status(404).json({ success: false, message: 'Jadwal ronda tidak ditemukan' });
    }

    await ronda.destroy();
    res.json({ success: true, message: 'Jadwal ronda berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getRondaList,
  createRonda,
  updateRonda,
  deleteRonda,
};
