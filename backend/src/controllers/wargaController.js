const { Op } = require('sequelize');
const { User } = require('../models');
const { hashIndex, generateNik } = require('../utils/cryptoHelper');
const { logActivity } = require('../utils/activityLogger');

// GET /api/warga
const getWargaList = async (req, res) => {
  try {
    const { search, role, blok, rt, RT, view } = req.query;
    const queryRt = rt || RT;
    const userRole = req.user?.role || 'warga';
    const where = {};

    // 1. FILTER HAK AKSES BERDASARKAN ROLE
    if (userRole === 'warga') {
      // Warga hanya bisa melihat data keluarganya sendiri
      // Jika memiliki noKk, tampilkan semua yang satu KK. Jika belum ada noKk, tampilkan diri sendiri.
      if (req.user.noKk) {
        where[Op.or] = [
          { noKk: req.user.noKk },
          { id: req.user.id },
        ];
      } else {
        where.id = req.user.id;
      }
    } else if (['rt', 'sekretaris'].includes(userRole)) {
      // Pengurus RT hanya bisa melihat warga di RT-nya sendiri
      where.rt = req.user.rt || '001';
    } else if (['admin', 'rw'].includes(userRole)) {
      // Super Admin dan RW bisa melihat semua RT, atau filter jika parameter ?rt= ada
      if (queryRt && queryRt !== 'all' && queryRt !== 'semua') {
        where.rt = queryRt;
      }
    }

    // 2. FILTER PENCARIAN & KRITERIA LAIN
    if (search) {
      where[Op.and] = [
        ...(where[Op.and] || []),
        {
          [Op.or]: [
            { nama: { [Op.like]: `%${search}%` } },
            { blokRumah: { [Op.like]: `%${search}%` } },
            { pekerjaan: { [Op.like]: `%${search}%` } },
          ],
        },
      ];
    }
    if (role) where.role = role;
    if (blok) where.blokRumah = { [Op.like]: `%${blok}%` };

    const warga = await User.findAll({
      where,
      attributes: { exclude: ['password'] },
      include: [
        {
          model: User,
          as: 'dibuatOleh',
          attributes: ['id', 'nama', 'role'],
        },
      ],
      order: [
        ['rt', 'ASC'],
        ['blokRumah', 'ASC'],
        ['nama', 'ASC'],
      ],
    });

    // Format data warga (JSON otomatis men-decrypt NIK, No KK, No HP via model toJSON)
    const formattedWarga = warga.map((w) => w.toJSON());

    // 3. GROUPING RESPONSE (JIKA DIMINTA VIA PARAMETER VIEW)
    let grouped = null;
    if (view === 'kk') {
      // Grouping per Kepala Keluarga / No KK
      const kkMap = {};
      formattedWarga.forEach((item) => {
        const kkKey = item.noKk || `NON_KK_${item.id}`;
        if (!kkMap[kkKey]) {
          kkMap[kkKey] = {
            noKk: item.noKk || 'Belum Ada No KK',
            kepalaKeluarga: null,
            alamat: item.blokRumah,
            rt: item.rt,
            rw: item.rw,
            anggota: [],
          };
        }
        if (item.hubunganKeluarga === 'Kepala Keluarga' || !kkMap[kkKey].kepalaKeluarga) {
          kkMap[kkKey].kepalaKeluarga = item.nama;
        }
        kkMap[kkKey].anggota.push(item);
      });
      grouped = Object.values(kkMap);
    } else if (view === 'rt') {
      // Grouping per RT
      const rtMap = {};
      formattedWarga.forEach((item) => {
        const rtKey = item.rt || 'Lainnya';
        if (!rtMap[rtKey]) {
          rtMap[rtKey] = {
            rt: rtKey,
            totalWarga: 0,
            warga: [],
          };
        }
        rtMap[rtKey].totalWarga += 1;
        rtMap[rtKey].warga.push(item);
      });
      grouped = Object.values(rtMap);
    }

    res.json({
      success: true,
      count: formattedWarga.length,
      userRole,
      userRt: req.user?.rt || '-',
      data: formattedWarga,
      grouped,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/warga/:id
const getWargaById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
    });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Data warga tidak ditemukan' });
    }

    // Role check: Warga hanya bisa melihat datanya sendiri / satu KK
    if (req.user.role === 'warga' && req.user.id !== user.id && (!user.noKk || user.noKk !== req.user.noKk)) {
      return res.status(403).json({ success: false, message: 'Akses terbatas untuk data keluarga Anda sendiri' });
    }

    // RT check
    if (['rt', 'sekretaris'].includes(req.user.role) && user.rt !== req.user.rt) {
      return res.status(403).json({ success: false, message: 'Anda hanya dapat melihat data warga di RT Anda' });
    }

    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/warga -> Pengurus membuat akun warga dari halaman Data Warga
const createWarga = async (req, res) => {
  try {
    let {
      nama,
      nik,
      noHp,
      password,
      blokRumah,
      rt,
      rw,
      statusKependudukan,
      role,
      isEmergencyContact,
      noKk,
      hubunganKeluarga,
      pekerjaan,
    } = req.body;

    const chosenRt = rt || req.user.rt || '001';

    // Generator NIK otomatis jika kosong
    if (!nik || String(nik).trim() === '') {
      nik = generateNik(chosenRt);
    } else {
      nik = String(nik).trim();
    }

    const targetHash = hashIndex(nik);
    const userExists = await User.findOne({
      where: {
        [Op.or]: [{ nik }, { nikHash: targetHash }],
      },
    });

    if (userExists) {
      return res.status(400).json({ success: false, message: 'Warga dengan NIK ini sudah terdaftar' });
    }

    // Role assignment: hanya admin / rw yang bisa bikin pengurus lain
    let newRole = 'warga';
    if (['admin', 'rw'].includes(req.user.role) && role) {
      newRole = role;
    } else if (req.user.role === 'rt' && role === 'sekretaris') {
      newRole = 'sekretaris';
    }

    const user = await User.create({
      nama,
      nik,
      noHp: noHp && String(noHp).trim() !== '' ? String(noHp).trim() : null,
      password: password || 'password123',
      blokRumah,
      rt: chosenRt,
      rw: rw || req.user.rw || '010',
      statusKependudukan: statusKependudukan || 'tetap',
      noKk: noKk ? String(noKk).trim() : null,
      hubunganKeluarga: hubunganKeluarga || 'Kepala Keluarga',
      pekerjaan: pekerjaan ? String(pekerjaan).trim() : '-',
      role: newRole,
      isEmergencyContact: !!isEmergencyContact,
      statusAkun: ['admin', 'rw', 'rt'].includes(req.user.role) ? 'aktif' : 'pending',
      dibuatOlehId: req.user.id || req.user._id,
    });

    await logActivity(req, {
      action: 'CREATE',
      module: 'Warga',
      recordId: user.id,
      detail: `Tambah data warga: ${user.nama} (RT ${chosenRt}, NIK: ${nik})`,
    });

    res.status(201).json({
      success: true,
      message: `Data warga ${user.nama} berhasil ditambahkan`,
      data: user.toJSON(),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/warga/:id
const updateWarga = async (req, res) => {
  try {
    const {
      nama,
      nik,
      password,
      noHp,
      blokRumah,
      rt,
      rw,
      statusKependudukan,
      isEmergencyContact,
      statusAktif,
      role,
      statusAkun,
      noKk,
      hubunganKeluarga,
      pekerjaan,
    } = req.body;

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Data warga tidak ditemukan' });
    }

    // Hak akses edit:
    // RT hanya boleh edit warga di RT-nya
    if (['rt', 'sekretaris'].includes(req.user.role) && user.rt !== req.user.rt) {
      return res.status(403).json({ success: false, message: 'Anda hanya boleh mengedit warga di RT Anda' });
    }

    if (nama) user.nama = nama;
    if (nik && String(nik).trim() !== '') user.nik = String(nik).trim();
    if (password && String(password).trim() !== '') user.password = String(password).trim();
    if (typeof noHp !== 'undefined') user.noHp = noHp && String(noHp).trim() !== '' ? String(noHp).trim() : null;
    if (blokRumah) user.blokRumah = blokRumah;
    if (rt && ['admin', 'rw'].includes(req.user.role)) user.rt = rt;
    if (rw && ['admin', 'rw'].includes(req.user.role)) user.rw = rw;
    if (statusKependudukan) user.statusKependudukan = statusKependudukan;
    if (typeof noKk !== 'undefined') user.noKk = noKk && String(noKk).trim() !== '' ? String(noKk).trim() : null;
    if (hubunganKeluarga) user.hubunganKeluarga = hubunganKeluarga;
    if (typeof pekerjaan !== 'undefined') user.pekerjaan = String(pekerjaan).trim() || '-';
    if (typeof isEmergencyContact !== 'undefined') user.isEmergencyContact = isEmergencyContact;
    if (typeof statusAktif !== 'undefined' && ['admin', 'rw', 'rt'].includes(req.user.role)) user.statusAktif = statusAktif;
    if (role && ['admin', 'rw'].includes(req.user.role)) user.role = role;
    if (statusAkun && ['admin', 'rw', 'rt'].includes(req.user.role)) user.statusAkun = statusAkun;

    await user.save();

    const detailLog = password
      ? `Reset Password & Update data warga: ${user.nama} (NIK: ${nik || 'tetap'}, RT ${user.rt})`
      : `Memperbarui data warga: ${user.nama} (RT ${user.rt})`;

    await logActivity(req, {
      action: 'UPDATE',
      module: 'Warga',
      recordId: user.id,
      detail: detailLog,
    });

    res.json({ success: true, message: 'Data warga berhasil diperbarui', data: user.toJSON() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/warga/:id
const deleteWarga = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Data warga tidak ditemukan' });
    }

    if (['rt', 'sekretaris'].includes(req.user.role) && user.rt !== req.user.rt) {
      return res.status(403).json({ success: false, message: 'Anda hanya dapat menghapus warga di RT Anda' });
    }

    const namaDeleted = user.nama;
    const rtDeleted = user.rt;

    await user.destroy();

    await logActivity(req, {
      action: 'DELETE',
      module: 'Warga',
      recordId: req.params.id,
      detail: `Menghapus warga: ${namaDeleted} (RT ${rtDeleted})`,
    });

    res.json({ success: true, message: 'Data warga berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getWargaList,
  getWargaById,
  createWarga,
  updateWarga,
  deleteWarga,
};
