const { Arisan, User } = require('../models');

const populateArisanDetails = async (arisanList) => {
  const users = await User.findAll({
    attributes: ['id', 'nama', 'blokRumah', 'noHp'],
  });
  const userMap = new Map(users.map((u) => [String(u.id), u]));

  return arisanList.map((a) => {
    const json = a.toJSON ? a.toJSON() : Object.assign({}, a);

    if (Array.isArray(json.peserta)) {
      json.peserta = json.peserta.map((p) => {
        const uId = typeof p.user === 'object' && p.user !== null ? (p.user.id || p.user._id) : p.user;
        return {
          ...p,
          user: userMap.get(String(uId)) || { id: uId, _id: uId, nama: 'Warga' },
        };
      });
    }

    if (Array.isArray(json.riwayatPemenang)) {
      json.riwayatPemenang = json.riwayatPemenang.map((r) => {
        const uId = typeof r.user === 'object' && r.user !== null ? (r.user.id || r.user._id) : r.user;
        return {
          ...r,
          user: userMap.get(String(uId)) || { id: uId, _id: uId, nama: 'Warga' },
        };
      });
    }

    return json;
  });
};

// GET /api/arisan
const getArisanList = async (req, res) => {
  try {
    const list = await Arisan.findAll({
      include: [
        {
          model: User,
          as: 'dikelolaOleh',
          attributes: ['id', 'nama', 'role'],
        },
      ],
      order: [
        ['status', 'ASC'],
        ['createdAt', 'DESC'],
      ],
    });

    const populated = await populateArisanDetails(list);
    res.json({ success: true, count: populated.length, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/arisan (Admin)
const createArisan = async (req, res) => {
  try {
    const { namaArisan, nominalIuran, periode, pesertaIds } = req.body;

    const pesertaList = Array.isArray(pesertaIds)
      ? pesertaIds.map((id) => ({ user: id, sudahMenang: false }))
      : [];

    const arisan = await Arisan.create({
      namaArisan,
      nominalIuran: Number(nominalIuran),
      periode: periode || 'bulanan',
      peserta: pesertaList,
      riwayatPemenang: [],
      dikelolaOlehId: req.user.id || req.user._id,
    });

    const populated = await Arisan.findByPk(arisan.id, {
      include: [
        {
          model: User,
          as: 'dikelolaOleh',
          attributes: ['id', 'nama', 'role'],
        },
      ],
    });

    const [formatted] = await populateArisanDetails([populated]);
    res.status(201).json({ success: true, message: 'Kelompok arisan berhasil dibuat', data: formatted });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/arisan/:id/peserta (Admin)
const tambahPesertaArisan = async (req, res) => {
  try {
    const { userId } = req.body;
    const arisan = await Arisan.findByPk(req.params.id);

    if (!arisan) {
      return res.status(404).json({ success: false, message: 'Data arisan tidak ditemukan' });
    }

    const currentPeserta = Array.isArray(arisan.peserta) ? [...arisan.peserta] : [];
    const sudahTerdaftar = currentPeserta.some((p) => {
      const uId = typeof p.user === 'object' && p.user !== null ? (p.user.id || p.user._id) : p.user;
      return String(uId) === String(userId);
    });

    if (sudahTerdaftar) {
      return res.status(400).json({ success: false, message: 'Warga ini sudah terdaftar dalam arisan ini' });
    }

    currentPeserta.push({ user: userId, sudahMenang: false });
    arisan.peserta = currentPeserta;
    await arisan.save();

    const populated = await Arisan.findByPk(arisan.id, {
      include: [
        {
          model: User,
          as: 'dikelolaOleh',
          attributes: ['id', 'nama', 'role'],
        },
      ],
    });

    const [formatted] = await populateArisanDetails([populated]);
    res.json({ success: true, message: 'Peserta berhasil ditambahkan', data: formatted });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/arisan/:id/kocok (Admin: Kocok Arisan)
const kocokArisan = async (req, res) => {
  try {
    const arisan = await Arisan.findByPk(req.params.id);

    if (!arisan) {
      return res.status(404).json({ success: false, message: 'Data arisan tidak ditemukan' });
    }

    if (arisan.status === 'selesai') {
      return res.status(400).json({ success: false, message: 'Seluruh putaran arisan ini telah selesai!' });
    }

    const [populatedForDraw] = await populateArisanDetails([arisan]);
    const belumMenang = (populatedForDraw.peserta || []).filter((p) => !p.sudahMenang);

    if (belumMenang.length === 0) {
      arisan.status = 'selesai';
      await arisan.save();
      return res.status(400).json({ success: false, message: 'Semua peserta sudah menang pada putaran sebelumnya' });
    }

    // Pemilihan Pemenang Acak (Random Lucky Draw)
    const randomIndex = Math.floor(Math.random() * belumMenang.length);
    const pemenang = belumMenang[randomIndex];

    const currentPeserta = Array.isArray(arisan.peserta) ? [...arisan.peserta] : [];
    const currentRiwayat = Array.isArray(arisan.riwayatPemenang) ? [...arisan.riwayatPemenang] : [];

    const totalDiterima = currentPeserta.length * Number(arisan.nominalIuran);

    // Tandai peserta menang
    const targetPeserta = currentPeserta.find((p) => {
      const uId = typeof p.user === 'object' && p.user !== null ? (p.user.id || p.user._id) : p.user;
      return String(uId) === String(pemenang.user.id || pemenang.user._id);
    });

    if (targetPeserta) {
      targetPeserta.sudahMenang = true;
      targetPeserta.tanggalMenang = new Date();
    }

    currentRiwayat.push({
      putaran: arisan.putaranKe,
      user: pemenang.user.id || pemenang.user._id,
      tanggalKocok: new Date(),
      nominalDiterima: totalDiterima,
    });

    arisan.peserta = currentPeserta;
    arisan.riwayatPemenang = currentRiwayat;

    const sisaPeserta = currentPeserta.filter((p) => !p.sudahMenang);
    if (sisaPeserta.length === 0) {
      arisan.status = 'selesai';
    } else {
      arisan.putaranKe = Number(arisan.putaranKe || 1) + 1;
    }

    await arisan.save();

    const populated = await Arisan.findByPk(arisan.id, {
      include: [
        {
          model: User,
          as: 'dikelolaOleh',
          attributes: ['id', 'nama', 'role'],
        },
      ],
    });

    const [formatted] = await populateArisanDetails([populated]);

    res.json({
      success: true,
      message: `🎉 Selamat kepada ${pemenang.user.nama} yang memenangkan kocokan arisan putaran ini!`,
      pemenang: pemenang.user,
      nominalDiterima: totalDiterima,
      data: formatted,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/arisan/:id (Admin)
const deleteArisan = async (req, res) => {
  try {
    const arisan = await Arisan.findByPk(req.params.id);
    if (!arisan) {
      return res.status(404).json({ success: false, message: 'Data arisan tidak ditemukan' });
    }

    await arisan.destroy();
    res.json({ success: true, message: 'Kelompok arisan berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getArisanList,
  createArisan,
  tambahPesertaArisan,
  kocokArisan,
  deleteArisan,
};
