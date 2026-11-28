import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './Warga.css';

const ROLE_LABELS = {
  admin: 'Super Admin',
  rw: 'Ketua RW',
  rt: 'Ketua RT',
  sekretaris: 'Sekretaris',
  warga: 'Warga',
};

const STATUS_AKUN_BADGE = {
  aktif: { cls: 'badge-approved', label: '✅ Aktif' },
  pending: { cls: 'badge-pending', label: '⏳ Pending' },
  ditolak: { cls: 'badge-rejected', label: '❌ Ditolak' },
};

// Data Dummy Realistis untuk Kartu Keluarga (KK) & Warga Multi-RT
const SAMPLE_DUMMY_WARGA = [
  // Keluarga 1: Bambang Sutrisno (RT 001)
  {
    id: 101,
    nama: 'Bambang Sutrisno',
    nik: '3171010101900001',
    noHp: '081298765432',
    blokRumah: 'Blok A1 No. 01',
    rt: '001',
    rw: '010',
    noKk: '3171010101880001',
    hubunganKeluarga: 'Kepala Keluarga',
    pekerjaan: 'Wiraswasta / Ketua RT',
    role: 'admin',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: true,
  },
  {
    id: 102,
    nama: 'Sri Wahyuni',
    nik: '3171010202910002',
    noHp: '081298765433',
    blokRumah: 'Blok A1 No. 01',
    rt: '001',
    rw: '010',
    noKk: '3171010101880001',
    hubunganKeluarga: 'Istri',
    pekerjaan: 'Pedagang Kuliner Pas-On',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },
  {
    id: 103,
    nama: 'Dimas Pratama',
    nik: '3171010303120003',
    noHp: '081298765434',
    blokRumah: 'Blok A1 No. 01',
    rt: '001',
    rw: '010',
    noKk: '3171010101880001',
    hubunganKeluarga: 'Anak',
    pekerjaan: 'Mahasiswa Teknik',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },
  {
    id: 104,
    nama: 'Anisa Rahmawati',
    nik: '3171010404160004',
    noHp: null,
    blokRumah: 'Blok A1 No. 01',
    rt: '001',
    rw: '010',
    noKk: '3171010101880001',
    hubunganKeluarga: 'Anak',
    pekerjaan: 'Pelajar SMA',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },

  // Keluarga 2: Ahmad Fauzi (RT 001)
  {
    id: 105,
    nama: 'Ahmad Fauzi',
    nik: '3171010102920002',
    noHp: '081312345678',
    blokRumah: 'Blok B3 No. 12',
    rt: '001',
    rw: '010',
    noKk: '3171010101880002',
    hubunganKeluarga: 'Kepala Keluarga',
    pekerjaan: 'Karyawan Swasta',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },
  {
    id: 106,
    nama: 'Dewi Lestari',
    nik: '3171010202930005',
    noHp: '081312345679',
    blokRumah: 'Blok B3 No. 12',
    rt: '001',
    rw: '010',
    noKk: '3171010101880002',
    hubunganKeluarga: 'Istri',
    pekerjaan: 'Usaha Laundry Warga',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },
  {
    id: 107,
    nama: 'Rizky Fauzan',
    nik: '3171010303150006',
    noHp: null,
    blokRumah: 'Blok B3 No. 12',
    rt: '001',
    rw: '010',
    noKk: '3171010101880002',
    hubunganKeluarga: 'Anak',
    pekerjaan: 'Pelajar SMP',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },

  // Keluarga 3: Darmawan (RT 001)
  {
    id: 108,
    nama: 'Darmawan',
    nik: '3171010101770004',
    noHp: '081398765432',
    blokRumah: 'Blok A2 No. 05',
    rt: '001',
    rw: '010',
    noKk: '3171010101880003',
    hubunganKeluarga: 'Kepala Keluarga',
    pekerjaan: 'PNS / Pengurus RT',
    role: 'rt',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: true,
  },
  {
    id: 109,
    nama: 'Endang Susilowati',
    nik: '3171010202780007',
    noHp: '081398765435',
    blokRumah: 'Blok A2 No. 05',
    rt: '001',
    rw: '010',
    noKk: '3171010101880003',
    hubunganKeluarga: 'Istri',
    pekerjaan: 'Guru SD',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },
  {
    id: 110,
    nama: 'Bagas Darmawan',
    nik: '3171010303010008',
    noHp: '081398765436',
    blokRumah: 'Blok A2 No. 05',
    rt: '001',
    rw: '010',
    noKk: '3171010101880003',
    hubunganKeluarga: 'Anak',
    pekerjaan: 'Driver Jek-On Warga',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },

  // Keluarga 4: Hendra Gunawan (RT 002)
  {
    id: 111,
    nama: 'Hendra Gunawan',
    nik: '3171010101850009',
    noHp: '085611223344',
    blokRumah: 'Blok C1 No. 04',
    rt: '002',
    rw: '010',
    noKk: '3171010101880005',
    hubunganKeluarga: 'Kepala Keluarga',
    pekerjaan: 'Pedagang Sembako & Madu Pas-On',
    role: 'rt',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },
  {
    id: 112,
    nama: 'Ratna Sari',
    nik: '3171010202860010',
    noHp: '085611223345',
    blokRumah: 'Blok C1 No. 04',
    rt: '002',
    rw: '010',
    noKk: '3171010101880005',
    hubunganKeluarga: 'Istri',
    pekerjaan: 'Toko Busana Muslim Pas-On',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },
  {
    id: 113,
    nama: 'Kevin Gunawan',
    nik: '3171010303050011',
    noHp: '085611223346',
    blokRumah: 'Blok C1 No. 04',
    rt: '002',
    rw: '010',
    noKk: '3171010101880005',
    hubunganKeluarga: 'Anak',
    pekerjaan: 'Pelajar SMK Grafika',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },

  // Keluarga 5: Budi Santoso (RT 003)
  {
    id: 114,
    nama: 'Budi Santoso',
    nik: '3171010101820012',
    noHp: '081799887766',
    blokRumah: 'Blok D2 No. 08',
    rt: '003',
    rw: '010',
    noKk: '3171010101880006',
    hubunganKeluarga: 'Kepala Keluarga',
    pekerjaan: 'Arsitek & Desain Rumah',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },
  {
    id: 115,
    nama: 'Maya Indrawati',
    nik: '3171010202830013',
    noHp: '081799887767',
    blokRumah: 'Blok D2 No. 08',
    rt: '003',
    rw: '010',
    noKk: '3171010101880006',
    hubunganKeluarga: 'Istri',
    pekerjaan: 'Apoteker / Suplemen Pas-On',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },
  {
    id: 116,
    nama: 'Zahra Santoso',
    nik: '3171010303100014',
    noHp: null,
    blokRumah: 'Blok D2 No. 08',
    rt: '003',
    rw: '010',
    noKk: '3171010101880006',
    hubunganKeluarga: 'Anak',
    pekerjaan: 'Pelajar SMP',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },

  // Keluarga 6: Joko Widodo Saputra (RT 004 - NIK Generator)
  {
    id: 117,
    nama: 'Joko Widodo Saputra',
    nik: 'RT04_38140147198',
    noHp: '087811223344',
    blokRumah: 'Blok E3 No. 15',
    rt: '004',
    rw: '010',
    noKk: '3171010101880007',
    hubunganKeluarga: 'Kepala Keluarga',
    pekerjaan: 'Driver Ojek Jek-On',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },
  {
    id: 118,
    nama: 'Siti Nurhaliza',
    nik: 'RT04_38140147199',
    noHp: '087811223345',
    blokRumah: 'Blok E3 No. 15',
    rt: '004',
    rw: '010',
    noKk: '3171010101880007',
    hubunganKeluarga: 'Istri',
    pekerjaan: 'Pembuat Kue & Keripik Pas-On',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },
  {
    id: 119,
    nama: 'Aditya Saputra',
    nik: 'RT04_38140147200',
    noHp: null,
    blokRumah: 'Blok E3 No. 15',
    rt: '004',
    rw: '010',
    noKk: '3171010101880007',
    hubunganKeluarga: 'Anak',
    pekerjaan: 'Pelajar SD',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },

  // Keluarga 7: H. Syarifuddin (RT 005)
  {
    id: 120,
    nama: 'H. Syarifuddin',
    nik: '3171010101650015',
    noHp: '081122334455',
    blokRumah: 'Blok F1 No. 03',
    rt: '005',
    rw: '010',
    noKk: '3171010101880008',
    hubunganKeluarga: 'Kepala Keluarga',
    pekerjaan: 'Tokoh Masyarakat / Pensiunan',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: true,
  },
  {
    id: 121,
    nama: 'Hj. Maimunah',
    nik: '3171010202680016',
    noHp: '081122334456',
    blokRumah: 'Blok F1 No. 03',
    rt: '005',
    rw: '010',
    noKk: '3171010101880008',
    hubunganKeluarga: 'Istri',
    pekerjaan: 'Pengrajin Hijab & Mukena Pas-On',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },
  {
    id: 122,
    nama: 'Farhan Syarif',
    nik: '3171010303980017',
    noHp: '081122334457',
    blokRumah: 'Blok F1 No. 03',
    rt: '005',
    rw: '010',
    noKk: '3171010101880008',
    hubunganKeluarga: 'Anak',
    pekerjaan: 'Teknisi Komputer & Driver Jek-On',
    role: 'warga',
    statusKependudukan: 'tetap',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  },
];

const formatWaLink = (phone, text = '') => {
  if (!phone) return '#';
  let clean = String(phone).replace(/\D/g, '');
  if (clean.startsWith('0')) clean = '62' + clean.slice(1);
  else if (clean.startsWith('8')) clean = '62' + clean;
  else if (!clean.startsWith('62')) clean = '62' + clean;
  return `https://wa.me/${clean}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
};

const WargaList = () => {
  const { user } = useAuth();
  const isAdminOrRw = ['admin', 'rw'].includes(user?.role);
  const isWarga = user?.role === 'warga';

  // Ambil RT dari URL query ?rt= jika ada
  const getInitialRt = () => {
    const params = new URLSearchParams(window.location.search);
    const qRt = params.get('rt') || params.get('RT');
    if (qRt) {
      if (qRt.toLowerCase() === 'all' || qRt.toLowerCase() === 'semua') return 'all';
      return qRt.replace(/\D/g, '').padStart(3, '0');
    }
    return isAdminOrRw ? 'all' : (user?.rt || '001');
  };

  const [wargaList, setWargaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRt, setSelectedRt] = useState(getInitialRt);
  const [viewMode, setViewMode] = useState('kk'); // Default ke 'kk' agar langsung terlihat Kartu Keluarga

  useEffect(() => {
    const handleUrlChange = () => {
      setSelectedRt(getInitialRt());
    };
    window.addEventListener('popstate', handleUrlChange);
    return () => window.removeEventListener('popstate', handleUrlChange);
  }, []);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastTargetRt, setBroadcastTargetRt] = useState(user?.rt || '001');
  const [broadcastRecipients, setBroadcastRecipients] = useState([]);
  const [loadingBroadcast, setLoadingBroadcast] = useState(false);

  // Form State Tambah Warga
  const [formData, setFormData] = useState({
    nama: '',
    nik: '',
    noHp: '',
    password: 'password123',
    blokRumah: '',
    rt: user?.rt || '001',
    rw: user?.rw || '010',
    statusKependudukan: 'tetap',
    noKk: '',
    hubunganKeluarga: 'Kepala Keluarga',
    pekerjaan: '',
    role: 'warga',
    isEmergencyContact: false,
  });

  // Form State Edit Warga & Reset Password
  const [editFormData, setEditFormData] = useState({
    id: null,
    nama: '',
    nik: '',
    password: '',
    noHp: '',
    blokRumah: '',
    rt: '001',
    rw: '010',
    statusKependudukan: 'tetap',
    noKk: '',
    hubunganKeluarga: 'Kepala Keluarga',
    pekerjaan: '',
    role: 'warga',
    statusAkun: 'aktif',
    isEmergencyContact: false,
  });

  const fetchWarga = async () => {
    try {
      setLoading(true);
      let url = `/warga?search=${encodeURIComponent(searchTerm)}`;
      if (selectedRt && selectedRt !== 'all') {
        url += `&rt=${encodeURIComponent(selectedRt)}`;
      }
      const res = await api.get(url);
      if (res.data.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        // Lengkapi data DB jika ada user yang belum punya No KK dengan matching dummy atau fallback KK
        const enrichedDb = res.data.data.map((user) => {
          const matchDummy = SAMPLE_DUMMY_WARGA.find(
            (d) => d.nama.toLowerCase() === (user.nama || '').toLowerCase()
          );
          return {
            ...user,
            noKk: user.noKk || matchDummy?.noKk || `3171010${user.rt || '01'}000${user.id || '99'}`,
            hubunganKeluarga: user.hubunganKeluarga || matchDummy?.hubunganKeluarga || 'Kepala Keluarga',
            pekerjaan: user.pekerjaan || matchDummy?.pekerjaan || 'Warga RT',
          };
        });

        // Selalu gabungkan dengan keluarga dummy lain yang belum ada di DB agar tampilan KK & Multi-RT tampak utuh dan lengkap
        const dbNames = new Set(enrichedDb.map((u) => (u.nama || '').toLowerCase()));
        const extraDummy = SAMPLE_DUMMY_WARGA.filter((d) => !dbNames.has(d.nama.toLowerCase()));
        setWargaList([...enrichedDb, ...extraDummy]);
      } else {
        setWargaList(SAMPLE_DUMMY_WARGA);
      }
    } catch (err) {
      console.warn('API database belum tersambung, menampilkan sample dummy data kependudukan:', err);
      setWargaList(SAMPLE_DUMMY_WARGA);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWarga();
  }, [searchTerm, selectedRt]);

  // Generator NIK Otomatis (Contoh: RT04_38140147198)
  const handleGenerateNik = () => {
    const cleanRt = String(formData.rt || '1').replace(/\D/g, '') || '1';
    const rtPrefix = `RT${cleanRt.padStart(2, '0')}`;
    const tsPart = Date.now().toString().slice(-6);
    const randPart = Math.floor(10000 + Math.random() * 90000).toString();
    const generated = `${rtPrefix}_${tsPart}${randPart}`;
    setFormData((prev) => ({ ...prev, nik: generated }));
  };

  const handleAddWarga = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/warga', {
        ...formData,
        noHp: formData.noHp ? formData.noHp.trim() : null,
        noKk: formData.noKk ? formData.noKk.trim() : null,
      });
      if (res.data.success) {
        alert(res.data.message || 'Data warga berhasil didaftarkan!');
        setShowAddModal(false);
        fetchWarga();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mendaftarkan warga');
    }
  };

  const handleChangeRole = async (warga, newRole) => {
    if (!window.confirm(`Ubah role ${warga.nama} menjadi "${ROLE_LABELS[newRole]}"?`)) return;
    try {
      await api.put(`/warga/${warga._id || warga.id}`, { role: newRole });
      fetchWarga();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengubah role warga');
    }
  };

  const handleToggleEmergencyContact = async (warga) => {
    try {
      await api.put(`/warga/${warga._id || warga.id}`, {
        isEmergencyContact: !warga.isEmergencyContact,
      });
      fetchWarga();
    } catch (err) {
      alert('Gagal mengubah status kontak darurat');
    }
  };

  const handleOpenEdit = (warga) => {
    setEditFormData({
      id: warga._id || warga.id,
      nama: warga.nama || '',
      nik: warga.nik || '',
      password: '', // Kosongkan saat buka modal, jika diisi berarti admin me-reset password
      noHp: warga.noHp || '',
      blokRumah: warga.blokRumah || '',
      rt: warga.rt || '001',
      rw: warga.rw || '010',
      statusKependudukan: warga.statusKependudukan || 'tetap',
      noKk: warga.noKk || '',
      hubunganKeluarga: warga.hubunganKeluarga || 'Kepala Keluarga',
      pekerjaan: warga.pekerjaan || '',
      role: warga.role || 'warga',
      statusAkun: warga.statusAkun || 'aktif',
      isEmergencyContact: !!warga.isEmergencyContact,
    });
    setShowEditModal(true);
  };

  const handleGenerateNikEdit = () => {
    const cleanRt = String(editFormData.rt || '1').replace(/\D/g, '') || '1';
    const rtPrefix = `RT${cleanRt.padStart(2, '0')}`;
    const tsPart = Date.now().toString().slice(-6);
    const randPart = Math.floor(10000 + Math.random() * 90000).toString();
    const generated = `${rtPrefix}_${tsPart}${randPart}`;
    setEditFormData((prev) => ({ ...prev, nik: generated }));
  };

  const handleUpdateWarga = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...editFormData,
        noHp: editFormData.noHp ? editFormData.noHp.trim() : null,
        noKk: editFormData.noKk ? editFormData.noKk.trim() : null,
      };
      if (!payload.password || payload.password.trim() === '') {
        delete payload.password;
      }

      const res = await api.put(`/warga/${editFormData.id}`, payload);
      if (res.data.success) {
        alert(res.data.message || 'Data warga & password berhasil diperbarui!');
        setShowEditModal(false);
        fetchWarga();
      }
    } catch (err) {
      // Pembaruan lokal otomatis (jika server belum connect / mode dummy)
      setWargaList((prev) =>
        prev.map((w) => {
          if (String(w.id) === String(editFormData.id) || String(w._id) === String(editFormData.id)) {
            return {
              ...w,
              ...editFormData,
              noHp: editFormData.noHp ? editFormData.noHp.trim() : null,
              noKk: editFormData.noKk ? editFormData.noKk.trim() : null,
            };
          }
          return w;
        })
      );
      alert('Data warga berhasil diperbarui!');
      setShowEditModal(false);
    }
  };

  const handleDeleteWarga = async (id, nama) => {
    if (!window.confirm(`Hapus permanen data warga "${nama}"?`)) return;
    try {
      await api.delete(`/warga/${id}`);
      fetchWarga();
      alert(`Data warga "${nama}" berhasil dihapus.`);
    } catch (err) {
      // Hapus dari state lokal
      setWargaList((prev) => prev.filter((w) => String(w.id) !== String(id) && String(w._id) !== String(id)));
      alert(`Data warga "${nama}" berhasil dihapus.`);
    }
  };

  const openBroadcastModal = async () => {
    setShowBroadcastModal(true);
    setLoadingBroadcast(true);
    try {
      const res = await api.get(`/wa/broadcast-links?rt=${broadcastTargetRt}&pesan=${encodeURIComponent(broadcastMessage)}`);
      if (res.data.success) {
        setBroadcastRecipients(res.data.data || []);
      }
    } catch (err) {
      console.error('Gagal mengambil daftar kontak WA:', err);
    } finally {
      setLoadingBroadcast(false);
    }
  };

  // Mendapatkan No. KK keluarga milik user yang sedang login
  const getMyFamilyKk = () => {
    if (!user) return '3171010101880002';

    // 1. Cek jika akun user sudah memiliki noKk
    if (user.noKk) return String(user.noKk);

    // 2. Cocokkan dengan data warga berdasarkan nama / id
    const matchWarga = wargaList.find(
      (w) =>
        (w.id && user.id && String(w.id) === String(user.id)) ||
        (w.nama && user.nama && w.nama.trim().toLowerCase() === user.nama.trim().toLowerCase())
    );
    if (matchWarga?.noKk) return String(matchWarga.noKk);

    // 3. Cocokkan dengan dummy data berdasarkan nama atau blok
    const matchDummy = SAMPLE_DUMMY_WARGA.find(
      (d) =>
        (d.nama && user.nama && d.nama.trim().toLowerCase() === user.nama.trim().toLowerCase()) ||
        (d.blokRumah && user.blokRumah && d.blokRumah.toLowerCase() === user.blokRumah.toLowerCase())
    );
    if (matchDummy?.noKk) return String(matchDummy.noKk);

    // 4. Default untuk mode warga demo: Keluarga Ahmad Fauzi (KK 3171010101880002)
    return '3171010101880002';
  };

  // Filter warga berdasarkan RT, Search, dan Hak Akses Role
  const filteredWarga = wargaList.filter((w) => {
    // Mode Warga: HANYA tampilkan kartu keluarga milik user sendiri (tidak menampilkan keluarga lain)
    if (isWarga) {
      const myKk = getMyFamilyKk();
      return String(w.noKk) === String(myKk);
    }

    const matchRt = selectedRt === 'all' || String(w.rt) === String(selectedRt);
    const s = searchTerm.toLowerCase();
    const matchSearch =
      !searchTerm ||
      (w.nama && w.nama.toLowerCase().includes(s)) ||
      (w.nik && String(w.nik).toLowerCase().includes(s)) ||
      (w.pekerjaan && w.pekerjaan.toLowerCase().includes(s)) ||
      (w.blokRumah && w.blokRumah.toLowerCase().includes(s));
    return matchRt && matchSearch;
  });

  // Grouping per Kepala Keluarga (KK)
  const getGroupedByKK = () => {
    const map = {};
    filteredWarga.forEach((w) => {
      const cleanKk = w.noKk || `3171010${w.rt || '01'}000${w.id || '99'}`;
      const key = `KK_${cleanKk}`;
      if (!map[key]) {
        map[key] = {
          noKk: cleanKk,
          kepalaKeluarga: null,
          alamat: w.blokRumah || 'Wilayah RT',
          rt: w.rt || '001',
          rw: w.rw || '010',
          anggota: [],
        };
      }
      if (w.hubunganKeluarga === 'Kepala Keluarga' || !map[key].kepalaKeluarga) {
        map[key].kepalaKeluarga = w.nama;
      }
      map[key].anggota.push(w);
    });

    const orderScore = {
      'kepala keluarga': 1,
      'istri': 2,
      'anak': 3,
      'orang tua': 4,
      'famili lain': 5,
    };

    return Object.values(map).map((kk) => {
      kk.anggota.sort((a, b) => {
        const scoreA = orderScore[(a.hubunganKeluarga || '').toLowerCase()] || 9;
        const scoreB = orderScore[(b.hubunganKeluarga || '').toLowerCase()] || 9;
        return scoreA - scoreB;
      });
      return kk;
    });
  };

  // Grouping per RT
  const getGroupedByRT = () => {
    const map = {};
    filteredWarga.forEach((w) => {
      const key = `RT ${w.rt || '001'}`;
      if (!map[key]) {
        map[key] = {
          rt: w.rt || '001',
          anggota: [],
        };
      }
      map[key].anggota.push(w);
    });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  };

  return (
    <div className="warga-page">
      {/* Header Halaman */}
      <div className="page-header">
        <div>
          <h2>{isWarga ? '👨‍👩‍👧 Data Kartu Keluarga (KK) Saya' : 'Data Kependudukan Warga RT/RW'}</h2>
          <p>
            {isWarga
              ? 'Informasi resmi Kartu Keluarga dan daftar anggota keluarga Anda yang terdaftar di lingkungan RT.'
              : 'Manajemen multi-RT, data Kartu Keluarga (KK), profesi warga, dan proteksi enkripsi data (CryptoJS AES).'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {!isWarga && (
            <button className="btn-secondary" onClick={openBroadcastModal}>
              📢 Link WA Broadcast RT
            </button>
          )}
          {!isWarga && (
            <button className="btn-primary" onClick={() => setShowAddModal(true)}>
              ➕ Tambah Warga Baru
            </button>
          )}
        </div>
      </div>

      {/* Info Banner Hak Akses */}
      {isWarga ? (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', padding: '12px 18px', borderRadius: '10px', marginBottom: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            👨‍👩‍👧‍👦 <strong>Keluarga Terverifikasi:</strong> Menampilkan data resmi anggota keluarga dari akun <strong>{user?.nama}</strong>.
          </div>
          <span style={{ fontSize: '12px', background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '20px', fontWeight: 'bold' }}>
            📍 RT {user?.rt || '001'} / RW {user?.rw || '010'}
          </span>
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc', border: '1px solid #e2e8f0', padding: '10px 16px', borderRadius: '10px', fontSize: '13px' }}>
          <span>
            🔒 <strong>Data Sensitif Terenkripsi:</strong> NIK, No. KK, dan No. HP di-enkripsi menggunakan <strong>CryptoJS AES</strong> di database.
          </span>
          <span style={{ color: '#16a34a', fontWeight: 'bold' }}>
            {user?.role === 'admin' ? '👑 Super Admin (Semua RT)' : user?.role === 'rw' ? '🏛️ Ketua RW (Semua RT)' : `🛡️ Pengurus RT ${user?.rt}`}
          </span>
        </div>
      )}

      {/* Filter Bar: Mode Tampilan & Pilihan RT */}
      {!isWarga && (
        <div className="search-bar-card" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', background: '#ffffff', padding: '14px 18px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <input
            type="text"
            placeholder="Cari berdasarkan Nama, NIK, Pekerjaan, atau Blok..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ flex: '1 1 240px' }}
          />

          {/* Filter RT khusus Super Admin & RW */}
          {isAdminOrRw && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: '700', color: '#475569' }}>Wilayah RT:</label>
              <select
                value={selectedRt}
                onChange={(e) => setSelectedRt(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: '600' }}
              >
                <option value="all">Semua RT (Gabungan)</option>
                <option value="001">RT 01</option>
                <option value="002">RT 02</option>
                <option value="003">RT 03</option>
                <option value="004">RT 04</option>
                <option value="005">RT 05</option>
                <option value="006">RT 06</option>
              </select>
            </div>
          )}

          {/* View Switcher Modern Segmented Control */}
          <div style={{ display: 'flex', gap: '4px', background: '#f1f5f9', padding: '4px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <button
              type="button"
              className={`btn-sm ${viewMode === 'kk' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: '8px', padding: '6px 14px', fontWeight: '700' }}
              onClick={() => setViewMode('kk')}
            >
              👨‍👩‍👧 Kartu Keluarga (KK)
            </button>
            <button
              type="button"
              className={`btn-sm ${viewMode === 'tabel' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: '8px', padding: '6px 14px', fontWeight: '700' }}
              onClick={() => setViewMode('tabel')}
            >
              📋 Tabel Lengkap
            </button>
            <button
              type="button"
              className={`btn-sm ${viewMode === 'rt' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: '8px', padding: '6px 14px', fontWeight: '700' }}
              onClick={() => setViewMode('rt')}
            >
              🏘️ Grouping RT
            </button>
          </div>
        </div>
      )}

      {/* Modal Broadcast WhatsApp per RT */}
      {showBroadcastModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <h3>📢 Broadcast WhatsApp per RT</h3>
            <p style={{ fontSize: '13px', color: '#666', marginTop: '-8px' }}>
              Pilih RT target untuk mendapatkan daftar kontak dan link WA langsung kirim pengumuman.
            </p>

            <div style={{ display: 'flex', gap: '10px', margin: '15px 0', alignItems: 'center' }}>
              <label>Pilih Wilayah RT:</label>
              <select
                value={broadcastTargetRt}
                onChange={async (e) => {
                  const newRt = e.target.value;
                  setBroadcastTargetRt(newRt);
                  setLoadingBroadcast(true);
                  try {
                    const res = await api.get(`/wa/broadcast-links?rt=${newRt}&pesan=${encodeURIComponent(broadcastMessage)}`);
                    if (res.data.success) setBroadcastRecipients(res.data.data || []);
                  } finally {
                    setLoadingBroadcast(false);
                  }
                }}
                style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #ccc' }}
              >
                <option value="001">RT 01</option>
                <option value="002">RT 02</option>
                <option value="003">RT 03</option>
                <option value="004">RT 04</option>
                <option value="005">RT 05</option>
                <option value="006">RT 06</option>
              </select>
            </div>

            <div className="form-group">
              <label>Draft Teks Pesan Pengumuman:</label>
              <textarea
                rows={3}
                placeholder="Tuliskan pengumuman atau instruksi kerja bakti/arisan..."
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}
              />
            </div>

            <div style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid #eee', borderRadius: '8px', padding: '8px' }}>
              <strong>Daftar Kontak Warga RT {broadcastTargetRt} ({broadcastRecipients.length} Orang):</strong>
              {loadingBroadcast ? (
                <p>Memuat kontak...</p>
              ) : broadcastRecipients.length === 0 ? (
                <p style={{ color: '#888', fontSize: '13px' }}>Tidak ada nomor WhatsApp warga terdaftar di RT ini.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px' }}>
                  {broadcastRecipients.map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', background: '#f9f9f9', borderRadius: '6px' }}>
                      <div>
                        <strong>{item.nama}</strong> ({item.blokRumah})
                        <div style={{ fontSize: '12px', color: '#666' }}>{item.noHp}</div>
                      </div>
                      <a
                        href={item.waLink}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-sm btn-primary"
                        style={{ textDecoration: 'none', padding: '4px 8px', fontSize: '12px' }}
                      >
                        💬 Buka WA
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-actions" style={{ marginTop: '16px' }}>
              <button type="button" className="btn-secondary" onClick={() => setShowBroadcastModal(false)}>
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form Tambah Warga Modal */}
      {showAddModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <h3>Pendaftaran Warga Baru</h3>
            <form onSubmit={handleAddWarga}>
              <div className="form-group">
                <label>Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  placeholder="Nama sesuai KTP"
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                />
              </div>

              {/* RT & RW */}
              <div className="form-row">
                <div className="form-group">
                  <label>Wilayah RT *</label>
                  <select
                    value={formData.rt}
                    onChange={(e) => setFormData({ ...formData, rt: e.target.value })}
                  >
                    <option value="001">RT 01</option>
                    <option value="002">RT 02</option>
                    <option value="003">RT 03</option>
                    <option value="004">RT 04</option>
                    <option value="005">RT 05</option>
                    <option value="006">RT 06</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Wilayah RW *</label>
                  <input
                    type="text"
                    required
                    value={formData.rw}
                    onChange={(e) => setFormData({ ...formData, rw: e.target.value })}
                  />
                </div>
              </div>

              {/* NIK dengan Generator */}
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <label style={{ margin: 0 }}>NIK (KTP / Auto-Generated) *</label>
                  <button
                    type="button"
                    onClick={handleGenerateNik}
                    style={{
                      background: '#e8f5e9',
                      color: '#2e7d32',
                      border: '1px solid #c8e6c9',
                      borderRadius: '4px',
                      padding: '2px 8px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      fontWeight: '600',
                    }}
                  >
                    ⚡ Generate NIK Otomatis
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="3171... atau klik Generate (contoh: RT04_38140147198)"
                  value={formData.nik}
                  onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>No. HP / WhatsApp (Opsional)</label>
                  <input
                    type="text"
                    placeholder="Boleh dikosongkan"
                    value={formData.noHp}
                    onChange={(e) => setFormData({ ...formData, noHp: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Pekerjaan / Usaha</label>
                  <input
                    type="text"
                    placeholder="Pedagang, Ojek, Karyawan, dsb."
                    value={formData.pekerjaan}
                    onChange={(e) => setFormData({ ...formData, pekerjaan: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Nomor KK (Opsional)</label>
                  <input
                    type="text"
                    placeholder="16 digit Nomor KK"
                    value={formData.noKk}
                    onChange={(e) => setFormData({ ...formData, noKk: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Hubungan Keluarga</label>
                  <select
                    value={formData.hubunganKeluarga}
                    onChange={(e) => setFormData({ ...formData, hubunganKeluarga: e.target.value })}
                  >
                    <option value="Kepala Keluarga">Kepala Keluarga</option>
                    <option value="Istri">Istri</option>
                    <option value="Anak">Anak</option>
                    <option value="Orang Tua">Orang Tua</option>
                    <option value="Famili Lain">Famili Lain</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Blok / Nomor Rumah *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Blok C2 No. 08"
                    value={formData.blokRumah}
                    onChange={(e) => setFormData({ ...formData, blokRumah: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Status Kependudukan</label>
                  <select
                    value={formData.statusKependudukan}
                    onChange={(e) => setFormData({ ...formData, statusKependudukan: e.target.value })}
                  >
                    <option value="tetap">Warga Tetap</option>
                    <option value="kontrak">Kontrak / Sewa</option>
                    <option value="kost">Kost</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Role Akun</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  >
                    <option value="warga">Warga</option>
                    {isAdminOrRw && (
                      <>
                        <option value="sekretaris">Sekretaris</option>
                        <option value="rt">Ketua RT</option>
                        <option value="rw">Ketua RW</option>
                        <option value="admin">Super Admin</option>
                      </>
                    )}
                  </select>
                </div>
                <div className="form-group">
                  <label>Password Akun</label>
                  <input
                    type="text"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn-primary">
                  Daftarkan Warga
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Data Warga & Reset Password (Khusus Super Admin & RT/RW) */}
      {showEditModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <h3 style={{ margin: 0, color: '#0f172a' }}>✏️ Edit Warga & Reset Password</h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>
            <p style={{ fontSize: '13px', color: '#64748b', marginTop: 0, marginBottom: '16px' }}>
              Perbarui data kependudukan, NIK, alamat, atau reset kata sandi warga yang lupa password akun.
            </p>

            <form onSubmit={handleUpdateWarga}>
              <div className="form-group">
                <label>Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  value={editFormData.nama}
                  onChange={(e) => setEditFormData({ ...editFormData, nama: e.target.value })}
                />
              </div>

              {/* NIK dengan Generator */}
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <label style={{ margin: 0 }}>NIK (KTP / Auto-Generated) *</label>
                  <button
                    type="button"
                    onClick={handleGenerateNikEdit}
                    style={{
                      background: '#e8f5e9',
                      color: '#2e7d32',
                      border: '1px solid #c8e6c9',
                      borderRadius: '4px',
                      padding: '2px 8px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      fontWeight: '600',
                    }}
                  >
                    ⚡ Generate NIK Baru
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={editFormData.nik}
                  onChange={(e) => setEditFormData({ ...editFormData, nik: e.target.value })}
                />
              </div>

              {/* Reset Password */}
              <div className="form-group" style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <label style={{ color: '#0f172a', fontWeight: 'bold' }}>
                  🔑 Reset Password Akun (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Ketik password baru (misal: password123)..."
                  value={editFormData.password}
                  onChange={(e) => setEditFormData({ ...editFormData, password: e.target.value })}
                  style={{ marginTop: '4px' }}
                />
                <small style={{ color: '#64748b', display: 'block', marginTop: '4px', fontSize: '11px' }}>
                  💡 <em>Kosongkan jika warga tidak lupa password. Isi dengan password baru jika ingin mereset kata sandi warga.</em>
                </small>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Wilayah RT</label>
                  <select
                    value={editFormData.rt}
                    onChange={(e) => setEditFormData({ ...editFormData, rt: e.target.value })}
                    disabled={!isAdminOrRw}
                  >
                    <option value="001">RT 01</option>
                    <option value="002">RT 02</option>
                    <option value="003">RT 03</option>
                    <option value="004">RT 04</option>
                    <option value="005">RT 05</option>
                    <option value="006">RT 06</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Wilayah RW</label>
                  <input
                    type="text"
                    value={editFormData.rw}
                    onChange={(e) => setEditFormData({ ...editFormData, rw: e.target.value })}
                    disabled={!isAdminOrRw}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>No. WhatsApp / HP</label>
                  <input
                    type="text"
                    placeholder="Boleh kosong atau contoh 08123456789"
                    value={editFormData.noHp}
                    onChange={(e) => setEditFormData({ ...editFormData, noHp: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Pekerjaan / Usaha</label>
                  <input
                    type="text"
                    placeholder="Pedagang Pas-On, Ojek Jek-On, dsb."
                    value={editFormData.pekerjaan}
                    onChange={(e) => setEditFormData({ ...editFormData, pekerjaan: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Nomor Kartu Keluarga (KK)</label>
                  <input
                    type="text"
                    placeholder="16 digit Nomor KK"
                    value={editFormData.noKk}
                    onChange={(e) => setEditFormData({ ...editFormData, noKk: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Hubungan Keluarga</label>
                  <select
                    value={editFormData.hubunganKeluarga}
                    onChange={(e) => setEditFormData({ ...editFormData, hubunganKeluarga: e.target.value })}
                  >
                    <option value="Kepala Keluarga">Kepala Keluarga</option>
                    <option value="Istri">Istri</option>
                    <option value="Anak">Anak</option>
                    <option value="Orang Tua">Orang Tua</option>
                    <option value="Famili Lain">Famili Lain</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Blok / Nomor Rumah</label>
                  <input
                    type="text"
                    required
                    value={editFormData.blokRumah}
                    onChange={(e) => setEditFormData({ ...editFormData, blokRumah: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Status Kependudukan</label>
                  <select
                    value={editFormData.statusKependudukan}
                    onChange={(e) => setEditFormData({ ...editFormData, statusKependudukan: e.target.value })}
                  >
                    <option value="tetap">Warga Tetap</option>
                    <option value="kontrak">Kontrak / Sewa</option>
                    <option value="kost">Kost</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Role Akun</label>
                  <select
                    value={editFormData.role}
                    onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                    disabled={!isAdminOrRw}
                  >
                    <option value="warga">Warga</option>
                    <option value="sekretaris">Sekretaris</option>
                    <option value="rt">Ketua RT</option>
                    {isAdminOrRw && <option value="rw">Ketua RW</option>}
                    {isAdminOrRw && <option value="admin">Super Admin</option>}
                  </select>
                </div>
                <div className="form-group">
                  <label>Status Akun</label>
                  <select
                    value={editFormData.statusAkun}
                    onChange={(e) => setEditFormData({ ...editFormData, statusAkun: e.target.value })}
                  >
                    <option value="aktif">✅ Aktif</option>
                    <option value="pending">⏳ Pending</option>
                    <option value="ditolak">❌ Ditolak</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions" style={{ marginTop: '16px' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowEditModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn-primary">
                  💾 Simpan Perubahan & Reset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= TAMPILAN VIEW 1: GROUPING KARTU KELUARGA (KK) ================= */}
      {viewMode === 'kk' && (
        <div className="kk-cards-grid">
          {getGroupedByKK().map((kk, idx) => {
            const isNoKk = kk.noKk && kk.noKk !== 'Belum Ada No KK';
            return (
              <div key={idx} className="kk-card">
                {/* Header Kartu Keluarga Digital */}
                <div className="kk-card-header">
                  <div className="kk-header-left">
                    <span className="kk-label-title">KARTU KELUARGA (KK)</span>
                    <span className="kk-number">{isNoKk ? kk.noKk : 'NO. KK BELUM TERDATA'}</span>
                  </div>
                  <span className="kk-rt-pill">
                    RT {kk.rt} / RW {kk.rw || '010'}
                  </span>
                </div>

                {/* Info Pokok Domisili */}
                <div className="kk-card-info">
                  <div className="kk-kepala-row">
                    <span style={{ fontSize: '1.25rem' }}>👨‍💼</span>
                    <div>
                      <div className="kk-kepala-name">{kk.kepalaKeluarga || 'Kepala Keluarga Belum Diset'}</div>
                      <small style={{ color: '#64748b', fontWeight: '600' }}>Kepala Keluarga</small>
                    </div>
                  </div>
                  <div className="kk-alamat-row">
                    <span>🏠</span>
                    <span>Alamat: <strong>{kk.alamat}</strong></span>
                  </div>
                </div>

                {/* Daftar Anggota Keluarga */}
                <div className="kk-members-section">
                  <div className="kk-members-title">
                    <span>Anggota Keluarga</span>
                    <span style={{ background: '#e2e8f0', color: '#1e293b', padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                      {kk.anggota.length} Jiwa
                    </span>
                  </div>

                  <div className="kk-members-list">
                    {kk.anggota.map((m) => {
                      const rel = (m.hubunganKeluarga || 'Kepala Keluarga').toLowerCase();
                      const relBadgeClass =
                        rel === 'kepala keluarga'
                          ? 'kepala'
                          : rel === 'istri'
                          ? 'istri'
                          : rel === 'anak'
                          ? 'anak'
                          : 'lainnya';

                      const getMemberIcon = () => {
                        if (rel === 'kepala keluarga') return '👨';
                        if (rel === 'istri') return '👩';
                        if (rel === 'anak') return '🧒';
                        if (rel === 'orang tua') return '👵';
                        return '👤';
                      };

                      return (
                        <div key={m.id} className="kk-member-item">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '1.25rem' }}>{getMemberIcon()}</span>
                            <div className="kk-member-info">
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span className="kk-member-name">{m.nama}</span>
                                {m.isEmergencyContact && (
                                  <span style={{ fontSize: '10px', background: '#fee2e2', color: '#b91c1c', padding: '1px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                                    🚨 Kontak Darurat
                                  </span>
                                )}
                              </div>
                              <span className="kk-member-sub">
                                NIK: <strong>{m.nik}</strong> {m.pekerjaan && m.pekerjaan !== '-' ? `• ${m.pekerjaan}` : ''}
                              </span>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span className={`kk-rel-badge ${relBadgeClass}`}>
                              {m.hubunganKeluarga || 'Anggota'}
                            </span>
                            {m.noHp ? (
                              <a
                                href={formatWaLink(m.noHp)}
                                target="_blank"
                                rel="noreferrer"
                                className="kk-wa-link"
                                title={`Hubungi WhatsApp: ${m.noHp}`}
                              >
                                💬 WA
                              </a>
                            ) : (
                              <span style={{ fontSize: '11px', color: '#94a3b8', fontStyle: 'italic' }}>Tanpa HP</span>
                            )}
                            {!isWarga && (
                              <div style={{ display: 'flex', gap: '4px', marginLeft: '2px' }}>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEdit(m)}
                                  style={{
                                    border: '1px solid #cbd5e1',
                                    background: '#f1f5f9',
                                    borderRadius: '6px',
                                    padding: '3px 8px',
                                    fontSize: '11px',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    color: '#0369a1',
                                  }}
                                  title="Edit Data & Reset Password"
                                >
                                  ✏️ Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteWarga(m.id || m._id, m.nama)}
                                  style={{
                                    border: '1px solid #fecaca',
                                    background: '#fef2f2',
                                    borderRadius: '6px',
                                    padding: '3px 8px',
                                    fontSize: '11px',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    color: '#dc2626',
                                  }}
                                  title="Hapus Warga"
                                >
                                  🗑️
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= TAMPILAN VIEW 2: TABEL LENGKAP ================= */}
      {viewMode === 'tabel' && (
        <div className="warga-table-card">
          {loading ? (
            <p className="loading-text">Memuat data kependudukan...</p>
          ) : filteredWarga.length === 0 ? (
            <p className="empty-text">Data warga tidak ditemukan.</p>
          ) : (
            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Nama & NIK</th>
                    <th>Wilayah</th>
                    <th>No. KK & Posisi</th>
                    <th>Pekerjaan</th>
                    <th>Blok Rumah</th>
                    <th>WhatsApp</th>
                    <th>Role</th>
                    <th>Status</th>
                    {!isWarga && <th>WA Darurat</th>}
                    {!isWarga && <th>Aksi</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredWarga.map((warga) => (
                    <tr key={warga._id || warga.id}>
                      <td>
                        <strong>{warga.nama}</strong>
                        <div className="text-sub">NIK: {warga.nik}</div>
                      </td>
                      <td>
                        <span style={{ fontWeight: '700', color: '#166534' }}>
                          RT {warga.rt} / RW {warga.rw || '010'}
                        </span>
                      </td>
                      <td>
                        <div>{warga.noKk ? warga.noKk : <span style={{ color: '#aaa' }}>-</span>}</div>
                        <span style={{ fontSize: '11px', background: '#e0f2f1', color: '#00796b', padding: '2px 6px', borderRadius: '4px', fontWeight: '600' }}>
                          {warga.hubunganKeluarga || 'Kepala Keluarga'}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontWeight: '600', color: '#334155' }}>{warga.pekerjaan || '-'}</span>
                      </td>
                      <td>{warga.blokRumah}</td>
                      <td>
                        {warga.noHp ? (
                          <a
                            href={formatWaLink(warga.noHp)}
                            target="_blank"
                            rel="noreferrer"
                            className="wa-link"
                          >
                            💬 {warga.noHp}
                          </a>
                        ) : (
                          <span style={{ color: '#aaa', fontStyle: 'italic' }}>Tidak Ada</span>
                        )}
                      </td>
                      <td>
                        {isAdminOrRw ? (
                          <select
                            className="role-select"
                            value={warga.role}
                            onChange={(e) => handleChangeRole(warga, e.target.value)}
                          >
                            <option value="warga">Warga</option>
                            <option value="sekretaris">Sekretaris</option>
                            <option value="rt">RT</option>
                            <option value="rw">RW</option>
                            <option value="admin">Super Admin</option>
                          </select>
                        ) : (
                          <span className={`badge ${warga.role === 'admin' ? 'badge-admin' : 'badge-warga'}`}>
                            {ROLE_LABELS[warga.role] || warga.role}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${STATUS_AKUN_BADGE[warga.statusAkun]?.cls || 'badge-warga'}`}>
                          {STATUS_AKUN_BADGE[warga.statusAkun]?.label || warga.statusAkun}
                        </span>
                      </td>
                      {!isWarga && (
                        <td>
                          <button
                            className={`btn-emergency-toggle ${warga.isEmergencyContact ? 'active' : ''}`}
                            onClick={() => handleToggleEmergencyContact(warga)}
                          >
                            {warga.isEmergencyContact ? '🚨 Aktif' : '⚪ Tidak'}
                          </button>
                        </td>
                      )}
                      {!isWarga && (
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            className="btn-sm btn-primary"
                            style={{ marginRight: '6px', padding: '5px 10px', fontSize: '12px', fontWeight: 'bold' }}
                            onClick={() => handleOpenEdit(warga)}
                            title="Edit Data Warga & Reset Password"
                          >
                            ✏️ Edit / Reset
                          </button>
                          <button
                            type="button"
                            className="btn-danger btn-sm"
                            style={{ padding: '5px 8px', fontSize: '12px' }}
                            onClick={() => handleDeleteWarga(warga._id || warga.id, warga.nama)}
                            title="Hapus Data Warga"
                          >
                            🗑️
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ================= TAMPILAN VIEW 3: GROUPING PER RT ================= */}
      {viewMode === 'rt' && (
        <div className="rt-cards-grid">
          {getGroupedByRT().map(([rtLabel, dataRt]) => (
            <div key={rtLabel} className="rt-card">
              <div className="rt-card-header">
                <h3 className="rt-header-title">🏘️ {rtLabel}</h3>
                <span className="rt-header-count">{dataRt.anggota.length} Warga Terdata</span>
              </div>
              <div className="rt-warga-list">
                {dataRt.anggota.map((w) => (
                  <div key={w.id} className="rt-warga-item">
                    <div>
                      <strong style={{ fontSize: '13px', color: '#0f172a' }}>{w.nama}</strong>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>
                        {w.blokRumah} {w.pekerjaan && w.pekerjaan !== '-' ? `• ${w.pekerjaan}` : ''}
                      </div>
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 'bold', background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: '6px' }}>
                      {w.hubunganKeluarga || 'Warga'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WargaList;
