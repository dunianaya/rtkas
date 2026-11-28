const { Kas, User, KasClosing } = require('../models');
const { logActivity } = require('../utils/activityLogger');

/**
 * Helper untuk mengecek apakah periode bulan & tahun kas sudah di-closing
 */
const isMonthClosed = async (tanggal, rt = '001') => {
  const d = new Date(tanggal);
  const bulan = d.getMonth() + 1; // 1 - 12
  const tahun = d.getFullYear();

  const closing = await KasClosing.findOne({
    where: { bulan, tahun, rt },
  });

  return { isClosed: !!closing, bulan, tahun, closing };
};

// GET /api/kas
const getKasSummary = async (req, res) => {
  try {
    const { rt, RT } = req.query;
    const queryRt = rt || RT;
    const userRole = req.user?.role || 'warga';
    const where = {};

    // Filter RT
    if (['rt', 'sekretaris'].includes(userRole)) {
      where.rt = req.user.rt || '001';
    } else if (['admin', 'rw'].includes(userRole)) {
      if (queryRt && queryRt !== 'all' && queryRt !== 'semua') {
        where.rt = queryRt;
      }
    } else if (userRole === 'warga') {
      where.rt = req.user.rt || '001';
    }

    const list = await Kas.findAll({
      where,
      include: [
        { model: User, as: 'warga', attributes: ['id', 'nama', 'blokRumah', 'noHp', 'rt'] },
        { model: User, as: 'dicatatOleh', attributes: ['id', 'nama'] },
      ],
      order: [['tanggal', 'DESC']],
    });

    // Ambil daftar closing untuk RT terkait
    const closings = await KasClosing.findAll({
      order: [
        ['tahun', 'DESC'],
        ['bulan', 'DESC'],
      ],
    });

    const closedSet = new Set(closings.map((c) => `${c.tahun}-${c.bulan}-${c.rt}`));

    // Tambahkan flag isClosed pada tiap transaksi
    const enrichedList = list.map((item) => {
      const d = new Date(item.tanggal);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}-${item.rt}`;
      const json = item.toJSON();
      json.isClosed = closedSet.has(key);
      return json;
    });

    const totalMasuk = list
      .filter((item) => item.tipe === 'masuk')
      .reduce((acc, curr) => acc + Number(curr.jumlah || 0), 0);

    const totalKeluar = list
      .filter((item) => item.tipe === 'keluar')
      .reduce((acc, curr) => acc + Number(curr.jumlah || 0), 0);

    const saldoAkhir = totalMasuk - totalKeluar;

    res.json({
      success: true,
      summary: {
        totalMasuk,
        totalKeluar,
        saldoAkhir,
      },
      count: enrichedList.length,
      userRt: req.user?.rt || '-',
      data: enrichedList,
      closings,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/kas (Admin / RW / RT)
const createKasTransaksi = async (req, res) => {
  try {
    const { tipe, kategori, jumlah, deskripsi, warga, bulanTahunIuran, tanggal, rt } = req.body;

    const kasRt = rt || req.user.rt || '001';
    const tgl = tanggal || new Date();

    // Cek apakah bulan transaksi sudah di-closing
    const { isClosed, bulan, tahun } = await isMonthClosed(tgl, kasRt);
    if (isClosed) {
      return res.status(400).json({
        success: false,
        message: `Periode Kas Bulan ${bulan}/${tahun} untuk RT ${kasRt} sudah ditutup buku (closing) dan tidak dapat ditambah transaksi baru.`,
      });
    }

    const kas = await Kas.create({
      tipe,
      kategori,
      jumlah: Number(jumlah),
      deskripsi,
      wargaId: warga || null,
      bulanTahunIuran: bulanTahunIuran || null,
      dicatatOlehId: req.user.id || req.user._id,
      tanggal: tgl,
      rt: kasRt,
    });

    await logActivity(req, {
      action: 'CREATE',
      module: 'Kas',
      recordId: kas.id,
      detail: `Catat kas ${tipe.toUpperCase()} Rp ${Number(jumlah).toLocaleString('id-ID')} (${kategori}) RT ${kasRt}`,
    });

    const populated = await Kas.findByPk(kas.id, {
      include: [
        { model: User, as: 'warga', attributes: ['id', 'nama', 'blokRumah'] },
        { model: User, as: 'dicatatOleh', attributes: ['id', 'nama'] },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Transaksi kas berhasil dicatat',
      data: populated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/kas/:id
const updateKas = async (req, res) => {
  try {
    const kas = await Kas.findByPk(req.params.id);
    if (!kas) {
      return res.status(404).json({ success: false, message: 'Data kas tidak ditemukan' });
    }

    // Cek apakah data lama berada di bulan yang sudah closed
    const oldCheck = await isMonthClosed(kas.tanggal, kas.rt);
    if (oldCheck.isClosed) {
      return res.status(400).json({
        success: false,
        message: `Kas periode ${oldCheck.bulan}/${oldCheck.tahun} sudah ditutup buku (closing) dan tidak dapat diubah.`,
      });
    }

    const { tipe, kategori, jumlah, deskripsi, warga, bulanTahunIuran, tanggal, rt } = req.body;

    const newDate = tanggal || kas.tanggal;
    const newRt = rt || kas.rt;

    // Jika tanggal diubah, cek apakah tanggal baru juga sudah di-closing
    const newCheck = await isMonthClosed(newDate, newRt);
    if (newCheck.isClosed) {
      return res.status(400).json({
        success: false,
        message: `Target tanggal periode ${newCheck.bulan}/${newCheck.tahun} sudah ditutup buku (closing).`,
      });
    }

    if (tipe) kas.tipe = tipe;
    if (kategori) kas.kategori = kategori;
    if (typeof jumlah !== 'undefined') kas.jumlah = Number(jumlah);
    if (deskripsi) kas.deskripsi = deskripsi;
    if (typeof warga !== 'undefined') kas.wargaId = warga || null;
    if (typeof bulanTahunIuran !== 'undefined') kas.bulanTahunIuran = bulanTahunIuran;
    if (tanggal) kas.tanggal = newDate;
    if (rt) kas.rt = newRt;

    await kas.save();

    await logActivity(req, {
      action: 'UPDATE',
      module: 'Kas',
      recordId: kas.id,
      detail: `Perbarui transaksi kas ID ${kas.id}: ${kas.tipe.toUpperCase()} Rp ${Number(kas.jumlah).toLocaleString('id-ID')}`,
    });

    res.json({ success: true, message: 'Transaksi kas berhasil diperbarui', data: kas });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/kas/:id (Admin only)
const deleteKas = async (req, res) => {
  try {
    const kas = await Kas.findByPk(req.params.id);
    if (!kas) {
      return res.status(404).json({ success: false, message: 'Data kas tidak ditemukan' });
    }

    // Cek apakah bulan transaksi sudah di-closing
    const { isClosed, bulan, tahun } = await isMonthClosed(kas.tanggal, kas.rt);
    if (isClosed) {
      return res.status(400).json({
        success: false,
        message: `Kas periode ${bulan}/${tahun} untuk RT ${kas.rt} sudah ditutup buku (closing) dan tidak dapat dihapus.`,
      });
    }

    const detailLog = `Hapus kas ${kas.tipe.toUpperCase()} Rp ${Number(kas.jumlah).toLocaleString('id-ID')} (${kas.kategori}) RT ${kas.rt}`;

    await kas.destroy();

    await logActivity(req, {
      action: 'DELETE',
      module: 'Kas',
      recordId: req.params.id,
      detail: detailLog,
    });

    res.json({ success: true, message: 'Transaksi kas berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getKasSummary,
  createKasTransaksi,
  updateKas,
  deleteKas,
};
