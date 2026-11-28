const path = require('path');
const fs = require('fs');
const { Surat, User, SuratTemplate } = require('../models');
const { generateSuratPDF } = require('../services/pdfService');
const { logActivity } = require('../utils/activityLogger');

const generateNomorSurat = async (template = null, userRt = '001', userRw = '010') => {
  const count = await Surat.count({ where: { status: 'approved' } });
  const romawiBulan = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const monthRomawi = romawiBulan[new Date().getMonth()];
  const year = new Date().getFullYear();
  const sequence = String(count + 1).padStart(3, '0');

  if (template && template.formatNomor) {
    return template.formatNomor
      .replace('{NO}', sequence)
      .replace('{KODE}', template.kodeSurat || 'SK')
      .replace('{RT}', userRt)
      .replace('{RW}', userRw)
      .replace('{BULAN}', monthRomawi)
      .replace('{TAHUN}', year);
  }

  return `${sequence}/RT${userRt}-RW${userRw}/${monthRomawi}/${year}`;
};

// POST /api/surat/request
const requestSurat = async (req, res) => {
  try {
    const { jenisSurat, keperluan, keteranganTambahan } = req.body;

    const surat = await Surat.create({
      pemohonId: req.user.id || req.user._id,
      jenisSurat,
      keperluan,
      keteranganTambahan,
    });

    await logActivity(req, {
      action: 'CREATE',
      module: 'Surat',
      recordId: surat.id,
      detail: `Pengajuan surat "${jenisSurat}" untuk keperluan "${keperluan}"`,
    });

    const populatedSurat = await Surat.findByPk(surat.id, {
      include: [
        {
          model: User,
          as: 'pemohon',
          attributes: ['id', 'nama', 'nik', 'noHp', 'blokRumah', 'rt', 'rw'],
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Permohonan surat pengantar berhasil diajukan',
      data: populatedSurat,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/surat
const getSuratList = async (req, res) => {
  try {
    const { rt, RT } = req.query;
    const queryRt = rt || RT;
    const userRole = req.user?.role || 'warga';
    const where = {};
    const pemohonWhere = {};

    if (userRole === 'warga') {
      where.pemohonId = req.user.id || req.user._id;
    } else if (['rt', 'sekretaris'].includes(userRole)) {
      pemohonWhere.rt = req.user.rt || '001';
    } else if (['admin', 'rw'].includes(userRole)) {
      if (queryRt && queryRt !== 'all' && queryRt !== 'semua') {
        pemohonWhere.rt = queryRt;
      }
    }

    const list = await Surat.findAll({
      where,
      include: [
        {
          model: User,
          as: 'pemohon',
          where: Object.keys(pemohonWhere).length > 0 ? pemohonWhere : undefined,
          attributes: ['id', 'nama', 'nik', 'noHp', 'blokRumah', 'statusKependudukan', 'rt', 'rw', 'pekerjaan'],
        },
        {
          model: User,
          as: 'disetujuiOleh',
          attributes: ['id', 'nama'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({ success: true, count: list.length, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/surat/:id/approve (Admin / RW / RT)
const approveSurat = async (req, res) => {
  try {
    const { id } = req.params;
    const surat = await Surat.findByPk(id, {
      include: [{ model: User, as: 'pemohon' }],
    });

    if (!surat) {
      return res.status(404).json({ success: false, message: 'Surat tidak ditemukan' });
    }

    if (surat.status === 'approved') {
      return res.status(400).json({ success: false, message: 'Surat sudah disetujui sebelumnya' });
    }

    // Cari template yang cocok dengan jenisSurat
    const template = await SuratTemplate.findOne({
      where: { namaSurat: surat.jenisSurat },
    });

    const userRt = surat.pemohon?.rt || req.user.rt || '001';
    const userRw = surat.pemohon?.rw || req.user.rw || '010';
    const nomorSurat = await generateNomorSurat(template, userRt, userRw);

    // Buat file PDF
    const { filePath, filename } = await generateSuratPDF({
      surat,
      pemohon: surat.pemohon,
      pengurus: req.user,
      nomorSurat,
    });

    surat.status = 'approved';
    surat.nomorSurat = nomorSurat;
    surat.disetujuiOlehId = req.user.id || req.user._id;
    surat.tanggalDisetujui = new Date();
    surat.pdfPath = filePath;
    surat.pdfUrl = `/storage/pdfs/${filename}`;

    await surat.save();

    await logActivity(req, {
      action: 'APPROVE',
      module: 'Surat',
      recordId: surat.id,
      detail: `Menyetujui surat ${surat.jenisSurat} (${nomorSurat}) pemohon: ${surat.pemohon?.nama}`,
    });

    res.json({
      success: true,
      message: 'Surat berhasil disetujui dan dokumen PDF telah dibuat',
      data: surat,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/surat/:id/reject (Admin / RW / RT)
const rejectSurat = async (req, res) => {
  try {
    const { catatanPengurus } = req.body;
    const surat = await Surat.findByPk(req.params.id, {
      include: [{ model: User, as: 'pemohon' }],
    });

    if (!surat) {
      return res.status(404).json({ success: false, message: 'Surat tidak ditemukan' });
    }

    surat.status = 'rejected';
    surat.catatanPengurus = catatanPengurus || 'Permohonan ditolak oleh Pengurus RT';
    await surat.save();

    await logActivity(req, {
      action: 'REJECT',
      module: 'Surat',
      recordId: surat.id,
      detail: `Menolak surat ${surat.jenisSurat} pemohon: ${surat.pemohon?.nama}. Alasan: ${surat.catatanPengurus}`,
    });

    res.json({
      success: true,
      message: 'Surat telah ditolak',
      data: surat,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/surat/:id/download
const downloadSuratPDF = async (req, res) => {
  try {
    const surat = await Surat.findByPk(req.params.id);
    if (!surat || !surat.pdfPath) {
      return res.status(404).json({ success: false, message: 'File PDF belum tersedia' });
    }

    if (!fs.existsSync(surat.pdfPath)) {
      return res.status(404).json({ success: false, message: 'File fisik PDF tidak ditemukan di server' });
    }

    res.download(surat.pdfPath, `Surat-Pengantar-${(surat.nomorSurat || 'draft').replace(/\//g, '-')}.pdf`);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  requestSurat,
  getSuratList,
  approveSurat,
  rejectSurat,
  downloadSuratPDF,
};
