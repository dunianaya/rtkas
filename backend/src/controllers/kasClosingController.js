const { Op } = require('sequelize');
const { Kas, KasClosing, User } = require('../models');
const { logActivity } = require('../utils/activityLogger');

// GET /api/kas/closing -> Ambil daftar riwayat closing
const getClosingList = async (req, res) => {
  try {
    const { rt, tahun } = req.query;
    const where = {};
    if (rt && rt !== 'all') where.rt = rt;
    if (tahun) where.tahun = tahun;

    if (['rt', 'sekretaris'].includes(req.user.role)) {
      where.rt = req.user.rt;
    }

    const list = await KasClosing.findAll({
      where,
      include: [{ model: User, as: 'dicatatOleh', attributes: ['id', 'nama', 'role'] }],
      order: [
        ['tahun', 'DESC'],
        ['bulan', 'DESC'],
      ],
    });

    res.json({ success: true, count: list.length, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/kas/closing -> Eksekusi tutup buku / closing kas bulanan
const executeClosing = async (req, res) => {
  try {
    const { bulan, tahun, rt, catatan } = req.body;

    if (!bulan || !tahun) {
      return res.status(400).json({ success: false, message: 'Bulan dan tahun closing wajib ditentukan' });
    }

    const closingRt = rt || req.user.rt || '001';
    const numBulan = parseInt(bulan, 10);
    const numTahun = parseInt(tahun, 10);

    // Cek apakah sudah pernah di-closing sebelumnya
    const existing = await KasClosing.findOne({
      where: { bulan: numBulan, tahun: numTahun, rt: closingRt },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Bulan ${numBulan}/${numTahun} untuk RT ${closingRt} sudah pernah di-closing sebelumnya`,
      });
    }

    // Hitung total kas masuk dan keluar pada bulan & tahun tersebut
    const startDate = new Date(numTahun, numBulan - 1, 1, 0, 0, 0);
    const endDate = new Date(numTahun, numBulan, 0, 23, 59, 59, 999);

    const transactions = await Kas.findAll({
      where: {
        rt: closingRt,
        tanggal: {
          [Op.between]: [startDate, endDate],
        },
      },
    });

    const totalMasuk = transactions
      .filter((t) => t.tipe === 'masuk')
      .reduce((acc, curr) => acc + Number(curr.jumlah || 0), 0);

    const totalKeluar = transactions
      .filter((t) => t.tipe === 'keluar')
      .reduce((acc, curr) => acc + Number(curr.jumlah || 0), 0);

    const saldoAkhir = totalMasuk - totalKeluar;

    const closing = await KasClosing.create({
      bulan: numBulan,
      tahun: numTahun,
      rt: closingRt,
      totalMasuk,
      totalKeluar,
      saldoAkhir,
      tanggalClosing: new Date(),
      catatan: catatan || `Tutup buku kas bulan ${numBulan}/${numTahun} RT ${closingRt}`,
      dicatatOlehId: req.user.id || req.user._id,
    });

    await logActivity(req, {
      action: 'CLOSING',
      module: 'Kas',
      recordId: closing.id,
      detail: `Closing kas bulan ${numBulan}/${numTahun} RT ${closingRt}. Masuk: Rp ${totalMasuk.toLocaleString('id-ID')}, Keluar: Rp ${totalKeluar.toLocaleString('id-ID')}, Saldo: Rp ${saldoAkhir.toLocaleString('id-ID')}`,
    });

    res.status(201).json({
      success: true,
      message: `Tutup buku kas bulan ${numBulan}/${numTahun} RT ${closingRt} berhasil disimpan dan terkunci!`,
      data: closing,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/kas/closing/:id -> Buka kunci closing (Super Admin only)
const reopenClosing = async (req, res) => {
  try {
    const closing = await KasClosing.findByPk(req.params.id);
    if (!closing) {
      return res.status(404).json({ success: false, message: 'Data closing tidak ditemukan' });
    }

    const detailLog = `Buka kembali tutup buku (re-open) kas bulan ${closing.bulan}/${closing.tahun} RT ${closing.rt}`;

    await closing.destroy();

    await logActivity(req, {
      action: 'DELETE',
      module: 'Kas',
      recordId: req.params.id,
      detail: detailLog,
    });

    res.json({
      success: true,
      message: `Tutup buku bulan ${closing.bulan}/${closing.tahun} berhasil dibuka kembali. Transaksi sekarang dapat diedit.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getClosingList,
  executeClosing,
  reopenClosing,
};

