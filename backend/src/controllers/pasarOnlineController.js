const { Op } = require('sequelize');
const { PasarOnline, User } = require('../models');
const { logActivity } = require('../utils/activityLogger');

// GET /api/pasar-online
const getProdukList = async (req, res) => {
  try {
    const { search, kategori, rt, RT } = req.query;
    const queryRt = rt || RT;
    const where = {};

    if (queryRt && queryRt !== 'all' && queryRt !== 'semua') {
      where.rt = queryRt;
    }

    if (kategori && kategori !== 'all') {
      where.kategori = kategori;
    }

    if (search) {
      where[Op.or] = [
        { namaProduk: { [Op.like]: `%${search}%` } },
        { deskripsi: { [Op.like]: `%${search}%` } },
        { namaPenjual: { [Op.like]: `%${search}%` } },
      ];
    }

    const list = await PasarOnline.findAll({
      where,
      include: [
        {
          model: User,
          as: 'penjual',
          attributes: ['id', 'nama', 'blokRumah', 'noHp', 'rt', 'pekerjaan'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({ success: true, count: list.length, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/pasar-online/:id
const getProdukById = async (req, res) => {
  try {
    const produk = await PasarOnline.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'penjual',
          attributes: ['id', 'nama', 'blokRumah', 'noHp', 'rt', 'pekerjaan'],
        },
      ],
    });

    if (!produk) {
      return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    }

    res.json({ success: true, data: produk });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/pasar-online
const createProduk = async (req, res) => {
  try {
    const { namaProduk, deskripsi, harga, foto, kategori, noHpWa, status, rt } = req.body;

    const produkRt = rt || req.user.rt || '001';
    const waNumber = noHpWa || req.user.noHp || '';

    const produk = await PasarOnline.create({
      namaProduk,
      deskripsi,
      harga: Number(harga) || 0,
      foto: foto || null,
      kategori: kategori || 'Makanan & Minuman',
      penjualId: req.user.id || req.user._id,
      namaPenjual: req.user.nama,
      noHpWa: waNumber,
      rt: produkRt,
      status: status || 'tersedia',
    });

    // Otomatis perbarui pekerjaan user jika belum diisi
    if (!req.user.pekerjaan || req.user.pekerjaan === '-') {
      req.user.pekerjaan = 'Pedagang / Usaha Warga';
      await req.user.save();
    }

    await logActivity(req, {
      action: 'CREATE',
      module: 'Pas-On',
      recordId: produk.id,
      detail: `Tambah jualan Pas-On: "${namaProduk}" Rp ${Number(harga).toLocaleString('id-ID')} oleh ${req.user.nama} (RT ${produkRt})`,
    });

    res.status(201).json({
      success: true,
      message: 'Produk berhasil dipublikasikan di Pas-On (Pasar Online)',
      data: produk,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/pasar-online/:id
const updateProduk = async (req, res) => {
  try {
    const produk = await PasarOnline.findByPk(req.params.id);
    if (!produk) {
      return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    }

    // Hanya pemilik produk atau admin/RW yang boleh mengedit
    if (produk.penjualId !== req.user.id && !['admin', 'rw'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Anda hanya boleh mengedit produk jualan Anda sendiri' });
    }

    const { namaProduk, deskripsi, harga, foto, kategori, noHpWa, status, rt } = req.body;

    if (namaProduk) produk.namaProduk = namaProduk;
    if (deskripsi) produk.deskripsi = deskripsi;
    if (typeof harga !== 'undefined') produk.harga = Number(harga);
    if (typeof foto !== 'undefined') produk.foto = foto;
    if (kategori) produk.kategori = kategori;
    if (noHpWa) produk.noHpWa = noHpWa;
    if (status) produk.status = status;
    if (rt) produk.rt = rt;

    await produk.save();

    await logActivity(req, {
      action: 'UPDATE',
      module: 'Pas-On',
      recordId: produk.id,
      detail: `Perbarui produk Pas-On: "${produk.namaProduk}"`,
    });

    res.json({ success: true, message: 'Produk berhasil diperbarui', data: produk });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/pasar-online/:id
const deleteProduk = async (req, res) => {
  try {
    const produk = await PasarOnline.findByPk(req.params.id);
    if (!produk) {
      return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    }

    if (produk.penjualId !== req.user.id && !['admin', 'rw', 'rt'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Anda tidak memiliki otoritas menghapus produk ini' });
    }

    const nama = produk.namaProduk;
    await produk.destroy();

    await logActivity(req, {
      action: 'DELETE',
      module: 'Pas-On',
      recordId: req.params.id,
      detail: `Hapus produk Pas-On: "${nama}"`,
    });

    res.json({ success: true, message: 'Produk berhasil dihapus dari Pas-On' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProdukList,
  getProdukById,
  createProduk,
  updateProduk,
  deleteProduk,
};

