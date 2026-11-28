const { SuratTemplate, User } = require('../models');
const { logActivity } = require('../utils/activityLogger');

// Default template bawaan sistem jika tabel masih kosong
const SEED_TEMPLATES = [
  {
    namaSurat: 'Surat Pengantar SKCK',
    kodeSurat: 'SKCK',
    formatNomor: '{NO}/SKCK/RT{RT}-RW{RW}/{BULAN}/{TAHUN}',
    isiTemplate:
      'Yang bertanda tangan di bawah ini Pengurus RT {RT} / RW {RW}, menerangkan dengan sebenarnya bahwa:\n\nNama: {NAMA}\nNIK: {NIK}\nAlamat: {ALAMAT}\nPekerjaan: {PEKERJAAN}\n\nAdalah benar warga kami yang bertempat tinggal di alamat tersebut dan berkelakuan baik. Surat pengantar ini diberikan untuk keperluan Pengurusan Surat Keterangan Catatan Kepolisian (SKCK) di Polsek setempat.\n\nDemikian surat ini dibuat agar dapat dipergunakan sebagaimana mestinya.',
    persyaratan: 'Fotokopi KTP, Fotokopi Kartu Keluarga (KK), Pasfoto 4x6 (2 lembar)',
  },
  {
    namaSurat: 'Surat Keterangan Domisili',
    kodeSurat: 'SKD',
    formatNomor: '{NO}/SKD/RT{RT}-RW{RW}/{BULAN}/{TAHUN}',
    isiTemplate:
      'Yang bertanda tangan di bawah ini Pengurus RT {RT} / RW {RW}, menerangkan dengan sebenarnya bahwa:\n\nNama: {NAMA}\nNIK: {NIK}\nAlamat KTP / Asal: {ALAMAT}\n\nAdalah benar berdomisili dan bertempat tinggal di lingkungan RT {RT} / RW {RW} kami sejak saat ini.\n\nSurat keterangan domisili ini diberikan untuk keperluan: {KEPERLUAN}.\n\nDemikian surat keterangan ini kami buat dengan sebenarnya untuk dipergunakan semestinya.',
    persyaratan: 'Fotokopi KTP, Fotokopi KK, Surat Pengantar Kontrakan (jika mengontrak)',
  },
  {
    namaSurat: 'Surat Keterangan Usaha (SKU)',
    kodeSurat: 'SKU',
    formatNomor: '{NO}/SKU/RT{RT}-RW{RW}/{BULAN}/{TAHUN}',
    isiTemplate:
      'Yang bertanda tangan di bawah ini Pengurus RT {RT} / RW {RW}, menerangkan bahwa warga kami:\n\nNama: {NAMA}\nNIK: {NIK}\nAlamat: {ALAMAT}\n\nBenar memiliki usaha aktif di lingkungan RT {RT} / RW {RW}.\nSurat ini dibuat untuk keperluan: {KEPERLUAN}.\n\nDemikian surat keterangan usaha ini dibuat agar dapat dipergunakan sebagaimana mestinya.',
    persyaratan: 'Fotokopi KTP, Foto Tempat Usaha / Usaha yang dijalankan',
  },
  {
    namaSurat: 'Surat Keterangan Kematian',
    kodeSurat: 'SKK',
    formatNomor: '{NO}/SKK/RT{RT}-RW{RW}/{BULAN}/{TAHUN}',
    isiTemplate:
      'Yang bertanda tangan di bawah ini Pengurus RT {RT} / RW {RW}, menerangkan bahwa:\n\nNama Pemohon: {NAMA}\nNIK: {NIK}\nAlamat: {ALAMAT}\n\nMenerangkan bahwa telah meninggal dunia warga kami atas nama tersebut untuk keperluan: {KEPERLUAN}.\n\nDemikian surat pengantar ini kami buat agar dapat diproses di tingkat Kelurahan.',
    persyaratan: 'Fotokopi KTP dan KK Jenazah, Surat Dokter / RS (jika ada)',
  },
];

// GET /api/surat-templates
const getSuratTemplates = async (req, res) => {
  try {
    let list = await SuratTemplate.findAll({
      order: [['namaSurat', 'ASC']],
    });

    // Jika belum ada template sama sekali, seed otomatis template default
    if (list.length === 0) {
      await SuratTemplate.bulkCreate(SEED_TEMPLATES);
      list = await SuratTemplate.findAll({ order: [['namaSurat', 'ASC']] });
    }

    res.json({ success: true, count: list.length, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/surat-templates/:id
const getSuratTemplateById = async (req, res) => {
  try {
    const item = await SuratTemplate.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Template surat tidak ditemukan' });
    }
    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/surat-templates (Admin / RW / RT)
const createSuratTemplate = async (req, res) => {
  try {
    const { namaSurat, kodeSurat, formatNomor, isiTemplate, persyaratan, rt, aktif } = req.body;

    const template = await SuratTemplate.create({
      namaSurat,
      kodeSurat: kodeSurat || 'SK',
      formatNomor: formatNomor || '{NO}/{KODE}/RT{RT}-RW{RW}/{BULAN}/{TAHUN}',
      isiTemplate,
      persyaratan: persyaratan || '-',
      rt: rt || null,
      aktif: typeof aktif !== 'undefined' ? aktif : true,
      dibuatOlehId: req.user.id || req.user._id,
    });

    await logActivity(req, {
      action: 'CREATE',
      module: 'Template Surat',
      recordId: template.id,
      detail: `Tambah template surat baru: "${template.namaSurat}" (${template.kodeSurat})`,
    });

    res.status(201).json({
      success: true,
      message: 'Template surat berhasil dibuat',
      data: template,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/surat-templates/:id (Admin / RW / RT)
const updateSuratTemplate = async (req, res) => {
  try {
    const item = await SuratTemplate.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Template surat tidak ditemukan' });
    }

    const { namaSurat, kodeSurat, formatNomor, isiTemplate, persyaratan, rt, aktif } = req.body;

    if (namaSurat) item.namaSurat = namaSurat;
    if (kodeSurat) item.kodeSurat = kodeSurat;
    if (formatNomor) item.formatNomor = formatNomor;
    if (isiTemplate) item.isiTemplate = isiTemplate;
    if (typeof persyaratan !== 'undefined') item.persyaratan = persyaratan;
    if (typeof rt !== 'undefined') item.rt = rt;
    if (typeof aktif !== 'undefined') item.aktif = aktif;

    await item.save();

    await logActivity(req, {
      action: 'UPDATE',
      module: 'Template Surat',
      recordId: item.id,
      detail: `Perbarui template surat: "${item.namaSurat}"`,
    });

    res.json({ success: true, message: 'Template surat berhasil diperbarui', data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/surat-templates/:id (Admin / RW / RT)
const deleteSuratTemplate = async (req, res) => {
  try {
    const item = await SuratTemplate.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Template surat tidak ditemukan' });
    }

    const nama = item.namaSurat;
    await item.destroy();

    await logActivity(req, {
      action: 'DELETE',
      module: 'Template Surat',
      recordId: req.params.id,
      detail: `Menghapus template surat: "${nama}"`,
    });

    res.json({ success: true, message: 'Template surat berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getSuratTemplates,
  getSuratTemplateById,
  createSuratTemplate,
  updateSuratTemplate,
  deleteSuratTemplate,
};

