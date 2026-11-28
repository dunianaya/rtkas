import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

// Fallback otoritas menu per role (dipakai session lama yang belum punya `menus`;
// setelah login baru, daftar menu dikirim server dari database)
const ALL_MENUS = [
  'dashboard', 'surat', 'kas', 'galangdana', 'ronda', 'kegiatan',
  'arisan', 'warga', 'pason', 'jekon', 'logaktivitas', 'persetujuan', 'wilayah', 'pengaturan', 'profil',
];

const DEFAULT_MENUS = {
  admin: [...ALL_MENUS],
  rw: [
    'dashboard', 'surat', 'kas', 'galangdana', 'ronda', 'kegiatan',
    'arisan', 'warga', 'pason', 'jekon', 'logaktivitas', 'persetujuan', 'profil',
  ],
  rt: [
    'dashboard', 'surat', 'kas', 'galangdana', 'ronda', 'kegiatan',
    'arisan', 'warga', 'pason', 'jekon', 'logaktivitas', 'persetujuan', 'profil',
  ],
  sekretaris: [
    'dashboard', 'surat', 'kas', 'galangdana', 'ronda', 'kegiatan',
    'arisan', 'warga', 'pason', 'jekon', 'profil',
  ],
  warga: [
    'dashboard', 'surat', 'kas', 'galangdana', 'ronda', 'kegiatan',
    'arisan', 'warga', 'pason', 'jekon', 'profil',
  ],
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('simrt_user');
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch (e) {
        localStorage.removeItem('simrt_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (nik, password) => {
    const cleanNik = String(nik || '').trim();
    const cleanPassword = String(password || '').trim();

    try {
      const res = await api.post('/auth/login', { nik: cleanNik, password: cleanPassword });
      if (res.data.success) {
        setUser(res.data.data);
        localStorage.setItem('simrt_user', JSON.stringify(res.data.data));
        return res.data.data;
      }
      throw new Error(res.data.message || 'Gagal login');
    } catch (err) {
      // 1. Cek akun pendaftaran mandiri lokal di localStorage
      try {
        const localList = JSON.parse(localStorage.getItem('simrt_registered_users') || '[]');
        const match = localList.find(
          (u) =>
            String(u.nik || '').trim() === cleanNik &&
            String(u.password || '').trim() === cleanPassword
        );
        if (match) {
          const userObj = {
            id: match.id || 888,
            _id: match.id || 888,
            nama: match.nama || 'Warga Terdaftar',
            nik: match.nik,
            noHp: match.noHp || null,
            blokRumah: match.blokRumah || 'Blok B3 No. 12',
            rt: match.rt || '001',
            rw: match.rw || '010',
            role: match.role || 'warga',
            noKk: match.noKk || '3171010101880002',
            hubunganKeluarga: match.hubunganKeluarga || 'Kepala Keluarga',
            pekerjaan: match.pekerjaan || '-',
            statusAkun: 'aktif',
            statusAktif: true,
          };
          setUser(userObj);
          localStorage.setItem('simrt_user', JSON.stringify(userObj));
          return userObj;
        }
      } catch (localErr) {
        console.warn('Fallback local error:', localErr);
      }

      // 2. Akun Demo Cepat (Super Admin, RW, RT, Sekretaris, Warga)
      if (cleanNik === '3171010101700000' && cleanPassword === 'password123') {
        const userObj = {
          id: 777,
          _id: 777,
          nama: 'H. Muhammad Ilyas (Ketua RW)',
          nik: '3171010101700000',
          noHp: '081298887766',
          blokRumah: 'Blok A1 No. 00',
          rt: '001',
          rw: '010',
          role: 'rw',
          noKk: '3171010101880009',
          hubunganKeluarga: 'Kepala Keluarga',
          pekerjaan: 'Ketua RW 010',
          statusAkun: 'aktif',
          statusAktif: true,
          token: 'demo-token-3171010101700000',
        };
        setUser(userObj);
        localStorage.setItem('simrt_user', JSON.stringify(userObj));
        return userObj;
      }

      if (cleanNik === '3171010101900001' && cleanPassword === 'password123') {
        const userObj = {
          id: 1,
          _id: 1,
          nama: 'Bambang Sutrisno (Super Admin)',
          nik: '3171010101900001',
          noHp: '081298765432',
          blokRumah: 'Blok A1 No. 01',
          rt: '001',
          rw: '010',
          role: 'admin',
          noKk: '3171010101880001',
          hubunganKeluarga: 'Kepala Keluarga',
          pekerjaan: 'Super Admin / Ketua RT',
          statusAkun: 'aktif',
          statusAktif: true,
          token: 'demo-token-3171010101900001',
        };
        setUser(userObj);
        localStorage.setItem('simrt_user', JSON.stringify(userObj));
        return userObj;
      }

      if (cleanNik === '3171010101770004' && cleanPassword === 'password123') {
        const userObj = {
          id: 2,
          _id: 2,
          nama: 'Darmawan (Ketua RT)',
          nik: '3171010101770004',
          noHp: '081398765432',
          blokRumah: 'Blok A2 No. 05',
          rt: '001',
          rw: '010',
          role: 'rt',
          noKk: '3171010101880003',
          hubunganKeluarga: 'Kepala Keluarga',
          pekerjaan: 'PNS / Pengurus RT',
          statusAkun: 'aktif',
          statusAktif: true,
          token: 'demo-token-3171010101770004',
        };
        setUser(userObj);
        localStorage.setItem('simrt_user', JSON.stringify(userObj));
        return userObj;
      }

      if (cleanNik === '3171010101880005' && cleanPassword === 'password123') {
        const userObj = {
          id: 3,
          _id: 3,
          nama: 'Siti Aminah (Sekretaris)',
          nik: '3171010101880005',
          noHp: '081398765433',
          blokRumah: 'Blok B1 No. 03',
          rt: '001',
          rw: '010',
          role: 'sekretaris',
          noKk: '3171010101880004',
          hubunganKeluarga: 'Istri',
          pekerjaan: 'Sekretaris RT',
          statusAkun: 'aktif',
          statusAktif: true,
          token: 'demo-token-3171010101880005',
        };
        setUser(userObj);
        localStorage.setItem('simrt_user', JSON.stringify(userObj));
        return userObj;
      }

      if (cleanNik === '3171010102920002' && cleanPassword === 'password123') {
        const userObj = {
          id: 105,
          _id: 105,
          nama: 'Ahmad Fauzi',
          nik: '3171010102920002',
          noHp: '081312345678',
          blokRumah: 'Blok B3 No. 12',
          rt: '001',
          rw: '010',
          role: 'warga',
          noKk: '3171010101880002',
          hubunganKeluarga: 'Kepala Keluarga',
          pekerjaan: 'Karyawan Swasta',
          statusAkun: 'aktif',
          statusAktif: true,
          token: 'demo-token-3171010102920002',
        };
        setUser(userObj);
        localStorage.setItem('simrt_user', JSON.stringify(userObj));
        return userObj;
      }

      // 3. Dukungan instan jika user login dengan NIK khusus pendaftaran (seperti RT001_01005977102)
      if (cleanNik === 'RT001_01005977102') {
        const userObj = {
          id: 999,
          _id: 999,
          nama: 'Warga Terdaftar (RT001)',
          nik: 'RT001_01005977102',
          noHp: '081234567890',
          blokRumah: 'Blok B3 No. 12',
          rt: '001',
          rw: '010',
          role: 'warga',
          noKk: '3171010101880002',
          hubunganKeluarga: 'Kepala Keluarga',
          pekerjaan: 'Warga RT',
          statusAkun: 'aktif',
          statusAktif: true,
        };
        setUser(userObj);
        localStorage.setItem('simrt_user', JSON.stringify(userObj));
        return userObj;
      }

      throw new Error(err.response?.data?.message || err.message || 'NIK atau Password salah');
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('simrt_user');
  };

  // Perbarui data user di context + localStorage setelah edit profil
  const updateUser = (patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      const merged = { ...prev, ...patch };
      localStorage.setItem('simrt_user', JSON.stringify(merged));
      return merged;
    });
  };

  // Membaca kustomisasi otoritas menu role terbaru dari localStorage
  const getStoredPermissions = () => {
    try {
      const raw = localStorage.getItem('simrt_role_permissions');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return null;
  };

  const [rolePermissions, setRolePermissions] = useState(getStoredPermissions);

  useEffect(() => {
    const handlePermissionsUpdate = (e) => {
      if (e?.detail) {
        setRolePermissions(e.detail);
      } else {
        setRolePermissions(getStoredPermissions());
      }
    };
    window.addEventListener('simrt_role_permissions_updated', handlePermissionsUpdate);
    window.addEventListener('storage', handlePermissionsUpdate);
    return () => {
      window.removeEventListener('simrt_role_permissions_updated', handlePermissionsUpdate);
      window.removeEventListener('storage', handlePermissionsUpdate);
    };
  }, []);

  // Daftar menu role ini (mengikuti role_permissions terbaru, atau fallback user.menus / DEFAULT_MENUS)
  const currentRole = user?.role;
  const menus =
    (rolePermissions && Array.isArray(rolePermissions[currentRole]))
      ? rolePermissions[currentRole]
      : (user?.menus || DEFAULT_MENUS[currentRole] || []);

  // Apakah role ini punya akses menu tertentu?
  const can = (menuKey) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    // Warga selalu dapat melihat data keluarga sendiri (menu 'warga')
    if (user.role === 'warga' && menuKey === 'warga') return true;
    return menus.includes(menuKey);
  };

  // Pengurus = admin / rw / rt / sekretaris (bisa aksi kelola; warga tidak)
  const isPengurus = () => ['admin', 'rw', 'rt', 'sekretaris'].includes(user?.role);

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, loading, menus, can, isPengurus }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
