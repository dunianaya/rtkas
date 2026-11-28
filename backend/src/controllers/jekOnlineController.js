const { Op } = require('sequelize');
const { JekOnline, User } = require('../models');
const { logActivity } = require('../utils/activityLogger');

// GET /api/jek-online -> Daftar driver ojek warga
const getDriverList = async (req, res) => {
  try {
    const { rt, RT, status, search } = req.query;
    const queryRt = rt || RT;
    const where = {};

    if (queryRt && queryRt !== 'all' && queryRt !== 'semua') {
      where.rt = queryRt;
    }

    if (status && status !== 'all') {
      where.status = status;
    }

    if (search) {
      where[Op.or] = [
        { namaDriver: { [Op.like]: `%${search}%` } },
        { kendaraan: { [Op.like]: `%${search}%` } },
        { catatan: { [Op.like]: `%${search}%` } },
      ];
    }

    const drivers = await JekOnline.findAll({
      where,
      include: [
        {
          model: User,
          as: 'driver',
          attributes: ['id', 'nama', 'blokRumah', 'noHp', 'rt', 'pekerjaan'],
        },
      ],
      order: [
        // Urutkan status: standby lebih dulu, lalu sibuk, lalu offline
        ['status', 'ASC'],
        ['createdAt', 'DESC'],
      ],
    });

    res.json({ success: true, count: drivers.length, data: drivers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/jek-online -> Warga mendaftar sebagai driver Jek-On
const registerDriver = async (req, res) => {
  try {
    const { kendaraan, platNomor, catatan, noHpWa, rt } = req.body;

    const driverRt = rt || req.user.rt || '001';
    const wa = noHpWa || req.user.noHp || '';

    // Cek apakah user sudah terdaftar sebagai driver
    const existing = await JekOnline.findOne({ where: { driverId: req.user.id } });
    if (existing) {
      existing.kendaraan = kendaraan || existing.kendaraan;
      existing.platNomor = platNomor || existing.platNomor;
      existing.catatan = catatan || existing.catatan;
      existing.noHpWa = wa || existing.noHpWa;
      existing.rt = driverRt;
      existing.status = 'standby';
      await existing.save();

      return res.json({
        success: true,
        message: 'Status driver Jek-On diperbarui menjadi STANDBY',
        data: existing,
      });
    }

    const driver = await JekOnline.create({
      driverId: req.user.id,
      namaDriver: req.user.nama,
      noHpWa: wa,
      rt: driverRt,
      kendaraan: kendaraan || 'Sepeda Motor',
      platNomor: platNomor || '-',
      status: 'standby',
      catatan: catatan || 'Siap melayani antar jemput warga RT sekitar.',
    });

    // Otomatis update pekerjaan di profil user jika masih kosong / '-'
    if (!req.user.pekerjaan || req.user.pekerjaan === '-') {
      req.user.pekerjaan = 'Driver Ojek Warga (Jek-On)';
      await req.user.save();
    }

    await logActivity(req, {
      action: 'CREATE',
      module: 'Jek-On',
      recordId: driver.id,
      detail: `Warga mendaftar driver Jek-On: ${req.user.nama} (${driver.kendaraan}) RT ${driverRt}`,
    });

    res.status(201).json({
      success: true,
      message: 'Selamat! Anda terdaftar sebagai driver Jek-On warga dan status siap menerima orderan.',
      data: driver,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/jek-online/status -> Ubah status driver (standby | sibuk | offline)
const updateDriverStatus = async (req, res) => {
  try {
    const { status, kendaraan, platNomor, catatan } = req.body;

    const driver = await JekOnline.findOne({ where: { driverId: req.user.id } });
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Profil driver belum terdaftar' });
    }

    if (status) driver.status = status;
    if (kendaraan) driver.kendaraan = kendaraan;
    if (platNomor) driver.platNomor = platNomor;
    if (catatan) driver.catatan = catatan;

    await driver.save();

    res.json({
      success: true,
      message: `Status Jek-On Anda kini: ${driver.status.toUpperCase()}`,
      data: driver,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/jek-online/:id (Hapus / Berhenti jadi driver)
const deleteDriver = async (req, res) => {
  try {
    const driver = await JekOnline.findByPk(req.params.id);
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver tidak ditemukan' });
    }

    if (driver.driverId !== req.user.id && !['admin', 'rw', 'rt'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Akses ditolak' });
    }

    const nama = driver.namaDriver;
    await driver.destroy();

    await logActivity(req, {
      action: 'DELETE',
      module: 'Jek-On',
      recordId: req.params.id,
      detail: `Driver ${nama} berhenti dari layanan Jek-On`,
    });

    res.json({ success: true, message: 'Driver berhasil dinonaktifkan dari Jek-On' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDriverList,
  registerDriver,
  updateDriverStatus,
  deleteDriver,
};

