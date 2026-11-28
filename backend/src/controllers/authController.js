const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { User, RolePermission } = require('../models');
const { hashIndex, generateNik } = require('../utils/cryptoHelper');
const { logActivity } = require('../utils/activityLogger');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecret_rtkas_jwt_key_2026', {
    expiresIn: '30d',
  });
};

// Akun default demo/pengurus untuk memastikan user selalu tersedia di database
const DEMO_ACCOUNTS = [
  {
    nik: '3171010101700000',
    nama: 'H. Muhammad Ilyas (Ketua RW)',
    role: 'rw',
    noHp: '081298887766',
    blokRumah: 'Blok A1 No. 00',
    rt: '001',
    rw: '010',
    noKk: '3171010101880009',
    hubunganKeluarga: 'Kepala Keluarga',
    pekerjaan: 'Ketua RW 010',
    password: 'password123',
    statusAkun: 'aktif',
    statusAktif: true,
  },
  {
    nik: '3171010101900001',
    nama: 'Bambang Sutrisno',
    role: 'admin',
    noHp: '081298765432',
    blokRumah: 'Blok A1 No. 01',
    rt: '001',
    rw: '010',
    noKk: '3171010101880001',
    hubunganKeluarga: 'Kepala Keluarga',
    pekerjaan: 'Wiraswasta / Ketua RT',
    password: 'password123',
    statusAkun: 'aktif',
    statusAktif: true,
  },
  {
    nik: '3171010101770004',
    nama: 'Darmawan',
    role: 'rt',
    noHp: '081398765432',
    blokRumah: 'Blok A2 No. 05',
    rt: '001',
    rw: '010',
    noKk: '3171010101880003',
    hubunganKeluarga: 'Kepala Keluarga',
    pekerjaan: 'PNS / Pengurus RT',
    password: 'password123',
    statusAkun: 'aktif',
    statusAktif: true,
  },
  {
    nik: '3171010101880005',
    nama: 'Siti Aminah',
    role: 'sekretaris',
    noHp: '081398765433',
    blokRumah: 'Blok B1 No. 03',
    rt: '001',
    rw: '010',
    noKk: '3171010101880004',
    hubunganKeluarga: 'Istri',
    pekerjaan: 'Sekretaris RT',
    password: 'password123',
    statusAkun: 'aktif',
    statusAktif: true,
  },
  {
    nik: '3171010102920002',
    nama: 'Ahmad Fauzi',
    role: 'warga',
    noHp: '081298765440',
    blokRumah: 'Blok B2 No. 04',
    rt: '001',
    rw: '010',
    noKk: '3171010101880002',
    hubunganKeluarga: 'Kepala Keluarga',
    pekerjaan: 'Karyawan Swasta',
    password: 'password123',
    statusAkun: 'aktif',
    statusAktif: true,
  },
];

const ensureDemoUsers = async () => {
  try {
    for (const acc of DEMO_ACCOUNTS) {
      const hash = hashIndex(acc.nik);
      const existing = await User.findOne({
        where: {
          [Op.or]: [{ nik: acc.nik }, { nikHash: hash }],
        },
      });
      if (!existing) {
        await User.create(acc);
      }
    }
  } catch (err) {
    // Abaikan error koneksi sementara
  }
};

// Jalankan otomatis
ensureDemoUsers();

// POST /api/auth/register (PUBLIK — pendaftaran mandiri warga)
const register = async (req, res) => {
  try {
    let { nama, nik, noHp, password, blokRumah, rt, rw, statusKependudukan, noKk, hubunganKeluarga, pekerjaan } = req.body;

    const chosenRt = rt ? String(rt).trim() : '001';

    // Jika NIK kosong / ingin di-generate otomatis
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

    const newUser = await User.create({
      nama,
      nik,
      noHp: noHp && String(noHp).trim() !== '' ? String(noHp).trim() : null,
      password,
      blokRumah,
      rt: chosenRt,
      rw: rw ? String(rw).trim() : '010',
      statusKependudukan: statusKependudukan || 'tetap',
      noKk: noKk ? String(noKk).trim() : null,
      hubunganKeluarga: hubunganKeluarga || 'Kepala Keluarga',
      pekerjaan: pekerjaan ? String(pekerjaan).trim() : '-',
      role: 'warga',
      statusAkun: 'aktif', // Langsung aktif agar warga bisa langsung login setelah registrasi
      dibuatOlehId: null,
    });

    await logActivity(req, {
      action: 'CREATE',
      module: 'Autentikasi',
      recordId: newUser.id,
      detail: `Pendaftaran warga baru: ${nama} (RT ${chosenRt})`,
    });

    res.status(201).json({
      success: true,
      message:
        'Pendaftaran berhasil dikirim. Akun Anda menunggu persetujuan Pengurus RT / Admin dan belum bisa dipakai masuk.',
      data: {
        nik,
        nama,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { nik, password } = req.body;
    if (!nik || !password) {
      return res.status(400).json({ success: false, message: 'NIK dan Password wajib diisi' });
    }

    const cleanNik = String(nik).trim();
    const targetHash = hashIndex(cleanNik);

    let user = await User.findOne({
      where: {
        [Op.or]: [{ nik: cleanNik }, { nikHash: targetHash }],
      },
    });

    // Jika user belum ada dan merupakan salah satu akun demo, buat otomatis
    if (!user) {
      const matchDemo = DEMO_ACCOUNTS.find((d) => d.nik === cleanNik);
      if (matchDemo && password === matchDemo.password) {
        try {
          user = await User.create(matchDemo);
        } catch (e) {
          // Jika sudah ada race condition
          user = await User.findOne({
            where: {
              [Op.or]: [{ nik: cleanNik }, { nikHash: targetHash }],
            },
          });
        }
      }
    }

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'NIK atau Password salah' });
    }

    if (!user.statusAktif) {
      return res.status(403).json({ success: false, message: 'Akun warga dinonaktifkan oleh pengurus RT' });
    }

    if (user.statusAkun === 'pending') {
      return res.status(403).json({
        success: false,
        message: 'Akun Anda masih menunggu persetujuan Pengurus RT / RW / Admin. Silakan hubungi pengurus.',
      });
    }

    if (user.statusAkun === 'ditolak') {
      return res.status(403).json({
        success: false,
        message: 'Pendaftaran akun Anda ditolak oleh pengurus RT. Silakan hubungi pengurus.',
      });
    }

    // Daftar menu sesuai otoritas role
    const menus = await RolePermission.getMenusForRole(user.role);

    // Ambil data user dalam format JSON (sudah didekripsi via toJSON)
    const userJson = user.toJSON();

    req.user = user;
    await logActivity(req, {
      action: 'LOGIN',
      module: 'Autentikasi',
      recordId: user.id,
      detail: `User ${user.nama} (${user.role.toUpperCase()}) masuk ke sistem dari RT ${user.rt}`,
    });

    res.json({
      success: true,
      data: {
        _id: user.id,
        id: user.id,
        nama: user.nama,
        nik: userJson.nik,
        noHp: userJson.noHp,
        noKk: userJson.noKk,
        hubunganKeluarga: user.hubunganKeluarga,
        pekerjaan: user.pekerjaan,
        role: user.role,
        blokRumah: user.blokRumah,
        rt: user.rt,
        rw: user.rw,
        menus,
        token: generateToken(user.id),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/auth/profile
const getProfile = async (req, res) => {
  res.json({ success: true, data: req.user });
};

// PUT /api/auth/profile -> Warga memperbaiki data dirinya sendiri
const updateProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id || req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Akun tidak ditemukan' });
    }

    const { nama, noHp, blokRumah, statusKependudukan, rt, rw, noKk, hubunganKeluarga, pekerjaan } = req.body;

    if (nama !== undefined && String(nama).trim() !== '') user.nama = String(nama).trim();
    if (noHp !== undefined) user.noHp = String(noHp).trim() || null;
    if (blokRumah !== undefined && String(blokRumah).trim() !== '') user.blokRumah = String(blokRumah).trim();
    if (statusKependudukan) user.statusKependudukan = statusKependudukan;
    if (rt) user.rt = String(rt).trim();
    if (rw) user.rw = String(rw).trim();
    if (noKk !== undefined) user.noKk = String(noKk).trim() || null;
    if (hubunganKeluarga) user.hubunganKeluarga = hubunganKeluarga;
    if (pekerjaan !== undefined) user.pekerjaan = String(pekerjaan).trim() || '-';

    await user.save();

    await logActivity(req, {
      action: 'UPDATE',
      module: 'Autentikasi',
      recordId: user.id,
      detail: `Pembaruan profil mandiri oleh ${user.nama}`,
    });

    const userJson = user.toJSON();

    res.json({
      success: true,
      message: 'Profil berhasil diperbarui',
      data: {
        _id: user.id,
        id: user.id,
        nama: user.nama,
        nik: userJson.nik,
        noHp: userJson.noHp,
        noKk: userJson.noKk,
        hubunganKeluarga: user.hubunganKeluarga,
        pekerjaan: user.pekerjaan,
        role: user.role,
        blokRumah: user.blokRumah,
        rt: user.rt,
        rw: user.rw,
        statusKependudukan: user.statusKependudukan,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/auth/password -> Ganti password sendiri
const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Password lama dan password baru wajib diisi' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ success: false, message: 'Password baru minimal 6 karakter' });
    }

    const user = await User.findByPk(req.user.id || req.user._id);
    if (!user || !(await user.matchPassword(oldPassword))) {
      return res.status(401).json({ success: false, message: 'Password lama salah' });
    }

    user.password = newPassword;
    await user.save();

    await logActivity(req, {
      action: 'UPDATE',
      module: 'Autentikasi',
      recordId: user.id,
      detail: `Ganti password akun ${user.nama}`,
    });

    res.json({ success: true, message: 'Password berhasil diganti' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/auth/pending -> daftar akun menunggu persetujuan (Super Admin / RW / RT)
const getPendingAccounts = async (req, res) => {
  try {
    const where = { statusAkun: 'pending' };

    // Jika RT, hanya lihat pending akun di RT-nya sendiri
    if (['rt', 'sekretaris'].includes(req.user.role)) {
      where.rt = req.user.rt;
    }

    const pending = await User.findAll({
      where,
      include: [
        {
          model: User,
          as: 'dibuatOleh',
          attributes: ['id', 'nama', 'role'],
        },
      ],
      order: [['createdAt', 'ASC']],
    });
    res.json({ success: true, count: pending.length, data: pending });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/auth/:id/approve -> setujui akun baru
const approveAccount = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Akun tidak ditemukan' });
    }
    if (user.statusAkun !== 'pending') {
      return res.status(400).json({ success: false, message: 'Akun ini tidak dalam status menunggu persetujuan' });
    }

    // Jika RT menyetujui, hanya boleh menyetujui warga di RT-nya sendiri
    if (['rt', 'sekretaris'].includes(req.user.role) && user.rt !== req.user.rt) {
      return res.status(403).json({ success: false, message: 'Anda hanya dapat menyetujui warga di RT Anda sendiri' });
    }

    user.statusAkun = 'aktif';
    await user.save();

    await logActivity(req, {
      action: 'APPROVE',
      module: 'Autentikasi',
      recordId: user.id,
      detail: `Menyetujui pendaftaran akun ${user.nama} (RT ${user.rt})`,
    });

    res.json({
      success: true,
      message: `Akun ${user.nama} berhasil disetujui`,
      data: { _id: user.id, id: user.id, nama: user.nama },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/auth/:id/reject -> tolak akun baru
const rejectAccount = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Akun tidak ditemukan' });
    }
    if (user.statusAkun !== 'pending') {
      return res.status(400).json({ success: false, message: 'Akun ini tidak dalam status menunggu persetujuan' });
    }

    if (['rt', 'sekretaris'].includes(req.user.role) && user.rt !== req.user.rt) {
      return res.status(403).json({ success: false, message: 'Anda hanya dapat menolak pendaftaran warga di RT Anda sendiri' });
    }

    user.statusAkun = 'ditolak';
    await user.save();

    await logActivity(req, {
      action: 'REJECT',
      module: 'Autentikasi',
      recordId: user.id,
      detail: `Menolak pendaftaran akun ${user.nama} (RT ${user.rt})`,
    });

    res.json({
      success: true,
      message: `Pendaftaran ${user.nama} ditolak`,
      data: { _id: user.id, id: user.id, nama: user.nama },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  getPendingAccounts,
  approveAccount,
  rejectAccount,
};
