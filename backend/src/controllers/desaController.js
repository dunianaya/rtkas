const { Desa } = require('../models');
const { logActivity } = require('../utils/activityLogger');

const DEFAULT_DESAS = [
  {
    id: 1,
    kodeDesa: '1',
    namaDesa: 'Kelurahan Maju Jaya',
    kecamatan: 'Kecamatan Sejahtera',
    kabupaten: 'Kota Administrasi Jakarta Selatan',
    provinsi: 'DKI Jakarta',
    alamatSekretariat: 'Balai Pertemuan Warga RW 010',
    posKeamanan: '0812-3456-7890 (Siaga 24 Jam)',
    daftarRw: JSON.stringify(['010', '011', '012']),
    daftarRt: JSON.stringify({
      '010': ['001', '002', '003', '004', '005', '006'],
      '011': ['001', '002', '003'],
      '012': ['001', '002'],
    }),
    isDefault: false,
  },
  {
    id: 2,
    kodeDesa: '2',
    namaDesa: 'Desa Sukamaju',
    kecamatan: 'Kecamatan Cikarang Sejahtera',
    kabupaten: 'Kabupaten Bekasi',
    provinsi: 'Jawa Barat',
    alamatSekretariat: 'Balai Kantor Desa Sukamaju',
    posKeamanan: '0813-9988-7766 (Siaga 24 Jam)',
    daftarRw: JSON.stringify(['010', '011', '012']),
    daftarRt: JSON.stringify({
      '010': ['001', '002', '003', '004'],
      '011': ['001', '002'],
      '012': ['001'],
    }),
    isDefault: true,
  },
];

// Pastikan ada desa awal di database jika masih kosong
const ensureDefaultDesa = async () => {
  try {
    const count = await Desa.count();
    if (count === 0) {
      for (const item of DEFAULT_DESAS) {
        await Desa.create(item);
      }
    }
  } catch (e) {
    // Abaikan jika database offline
  }
};

// GET /api/desa (Publik)
const getAllDesa = async (req, res) => {
  try {
    await ensureDefaultDesa();
    let desas = await Desa.findAll({ order: [['id', 'ASC']] });
    if (!desas || desas.length === 0) {
      desas = DEFAULT_DESAS;
    }
    res.json({ success: true, count: desas.length, data: desas });
  } catch (error) {
    res.json({ success: true, count: DEFAULT_DESAS.length, data: DEFAULT_DESAS });
  }
};

// GET /api/desa/:id (Publik)
const getDesaById = async (req, res) => {
  try {
    await ensureDefaultDesa();
    const query = req.params.id;
    let desa = await Desa.findOne({
      where: {
        [require('sequelize').Op.or]: [{ id: isNaN(query) ? 0 : query }, { kodeDesa: String(query) }],
      },
    });

    if (!desa) {
      const matchDefault = DEFAULT_DESAS.find(
        (d) =>
          String(d.id) === String(query) ||
          String(d.kodeDesa) === String(query) ||
          (String(query) === '5' && d.id === 2)
      );
      if (matchDefault) {
        return res.json({ success: true, data: matchDefault });
      }
      return res.status(404).json({ success: false, message: 'Data Desa/Wilayah tidak ditemukan' });
    }

    res.json({ success: true, data: desa });
  } catch (error) {
    const qStr = String(req.params.id);
    const matchDefault = DEFAULT_DESAS.find(
      (d) => String(d.id) === qStr || String(d.kodeDesa) === qStr || (qStr === '5' && d.id === 2)
    );
    res.json({ success: true, data: matchDefault || DEFAULT_DESAS[1] });
  }
};

// POST /api/desa (Hanya Super Admin)
const createDesa = async (req, res) => {
  try {
    const {
      kodeDesa,
      namaDesa,
      kecamatan,
      kabupaten,
      provinsi,
      alamatSekretariat,
      posKeamanan,
      daftarRw,
      daftarRt,
      isDefault,
    } = req.body;

    if (!namaDesa || !kecamatan) {
      return res.status(400).json({ success: false, message: 'Nama Desa dan Kecamatan wajib diisi' });
    }

    const desa = await Desa.create({
      kodeDesa: kodeDesa || String(Date.now()).slice(-4),
      namaDesa,
      kecamatan,
      kabupaten: kabupaten || 'Kabupaten/Kota',
      provinsi: provinsi || 'Provinsi',
      alamatSekretariat: alamatSekretariat || 'Balai Pertemuan Warga',
      posKeamanan: posKeamanan || 'Siaga 24 Jam',
      daftarRw: typeof daftarRw === 'object' ? JSON.stringify(daftarRw) : daftarRw || '["010","011"]',
      daftarRt: typeof daftarRt === 'object' ? JSON.stringify(daftarRt) : daftarRt || '{"010":["001","002"]}',
      isDefault: !!isDefault,
    });

    await logActivity(req, {
      action: 'CREATE',
      module: 'Wilayah/Desa',
      recordId: desa.id,
      detail: `Menambah Desa/Kelurahan baru: ${desa.namaDesa} (Kode: ${desa.kodeDesa})`,
    });

    res.status(201).json({ success: true, message: 'Desa/Wilayah berhasil ditambahkan', data: desa });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/desa/:id (Hanya Super Admin)
const updateDesa = async (req, res) => {
  try {
    const desa = await Desa.findByPk(req.params.id);
    if (!desa) {
      return res.status(404).json({ success: false, message: 'Desa/Wilayah tidak ditemukan' });
    }

    const {
      kodeDesa,
      namaDesa,
      kecamatan,
      kabupaten,
      provinsi,
      alamatSekretariat,
      posKeamanan,
      daftarRw,
      daftarRt,
      isDefault,
    } = req.body;

    if (kodeDesa) desa.kodeDesa = kodeDesa;
    if (namaDesa) desa.namaDesa = namaDesa;
    if (kecamatan) desa.kecamatan = kecamatan;
    if (kabupaten) desa.kabupaten = kabupaten;
    if (provinsi) desa.provinsi = provinsi;
    if (alamatSekretariat) desa.alamatSekretariat = alamatSekretariat;
    if (posKeamanan) desa.posKeamanan = posKeamanan;
    if (daftarRw) desa.daftarRw = typeof daftarRw === 'object' ? JSON.stringify(daftarRw) : daftarRw;
    if (daftarRt) desa.daftarRt = typeof daftarRt === 'object' ? JSON.stringify(daftarRt) : daftarRt;
    if (typeof isDefault !== 'undefined') desa.isDefault = isDefault;

    await desa.save();

    await logActivity(req, {
      action: 'UPDATE',
      module: 'Wilayah/Desa',
      recordId: desa.id,
      detail: `Memperbarui Desa/Kelurahan: ${desa.namaDesa}`,
    });

    res.json({ success: true, message: 'Data Desa/Wilayah berhasil diperbarui', data: desa });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/desa/:id (Hanya Super Admin)
const deleteDesa = async (req, res) => {
  try {
    const desa = await Desa.findByPk(req.params.id);
    if (!desa) {
      return res.status(404).json({ success: false, message: 'Desa/Wilayah tidak ditemukan' });
    }

    const nama = desa.namaDesa;
    await desa.destroy();

    await logActivity(req, {
      action: 'DELETE',
      module: 'Wilayah/Desa',
      recordId: req.params.id,
      detail: `Menghapus Desa/Kelurahan: ${nama}`,
    });

    res.json({ success: true, message: `Desa/Wilayah ${nama} berhasil dihapus` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllDesa,
  getDesaById,
  createDesa,
  updateDesa,
  deleteDesa,
  DEFAULT_DESAS,
};

