import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './Kegiatan.css';

const KATEGORI_LIST = [
  'Kerja Bakti',
  'Posyandu Balita & Lansia',
  'Rapat Warga / Pengurus',
  'Pengajian / Keagamaan',
  'Olahraga Bersama',
  'Peringatan Hari Besar',
  'Lainnya',
];

const STATUS_LIST = [
  { value: 'akan_datang', label: '🕒 Akan Datang' },
  { value: 'berlangsung', label: '🔵 Berlangsung' },
  { value: 'selesai', label: '✅ Selesai' },
  { value: 'dibatalkan', label: '❌ Dibatalkan' },
];

const DEFAULT_KEGIATAN = [
  {
    _id: 1,
    id: 1,
    judul: 'Kerja Bakti Lingkungan & Pembersihan Saluran Air',
    kategori: 'Kerja Bakti',
    tanggal: '2026-10-28',
    waktu: '07:30 - 11:00 WIB',
    lokasi: 'Seluruh Gang RT 001 - RT 006',
    deskripsi: 'Gotong royong membersihkan selokan, sampah daun, dan pemangkasan dahan pohon menjelang musim hujan.',
    status: 'akan_datang',
    pesertaHadir: [{ _id: '1', nama: 'Bambang S.' }, { _id: '2', nama: 'Ahmad Fauzi' }],
    penanggungJawab: { nama: 'Bambang Sutrisno' },
  },
  {
    _id: 2,
    id: 2,
    judul: 'Posyandu Balita & Imunisasi Anak',
    kategori: 'Posyandu Balita & Lansia',
    tanggal: '2026-11-05',
    waktu: '08:30 - 11:30 WIB',
    lokasi: 'Balai Pertemuan Warga RW 010',
    deskripsi: 'Penimbangan balita, pembagian vitamin A, dan pemeriksaan kesehatan rutin lansia oleh bidan puskesmas.',
    status: 'akan_datang',
    pesertaHadir: [],
    penanggungJawab: { nama: 'Kader Posyandu RW 010' },
  },
  {
    _id: 3,
    id: 3,
    judul: 'Musyawarah Warga & Laporan Kas Bulanan',
    kategori: 'Rapat Warga / Pengurus',
    tanggal: '2026-10-15',
    waktu: '19:30 - 21:30 WIB',
    lokasi: 'Balai Warga RT 001',
    deskripsi: 'Laporan pertanggungjawaban kas RT dan sosialisasi program keamanan lingkungan siskamling.',
    status: 'selesai',
    pesertaHadir: [{ _id: '1' }],
    penanggungJawab: { nama: 'Pengurus RT 001' },
  },
];

const KegiatanList = () => {
  const { user } = useAuth();
  const canManage = ['admin', 'rw', 'rt', 'sekretaris'].includes(user?.role);
  const [list, setList] = useState(DEFAULT_KEGIATAN);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    judul: '',
    kategori: 'Kerja Bakti',
    tanggal: '',
    waktu: '07:30 - 11:00 WIB',
    lokasi: 'Balai Warga RT 001',
    deskripsi: '',
  });

  const fetchKegiatan = async () => {
    try {
      setLoading(true);
      const res = await api.get('/kegiatan');
      if (res.data && res.data.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        setList(res.data.data);
      }
    } catch (err) {
      console.warn('API /kegiatan offline, menggunakan data fallback lokal:', err);
      setList(DEFAULT_KEGIATAN);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKegiatan();
  }, []);

  const resetForm = () =>
    setFormData({
      judul: '',
      kategori: 'Kerja Bakti',
      tanggal: '',
      waktu: '07:30 - 11:00 WIB',
      lokasi: 'Balai Warga RT 001',
      deskripsi: '',
    });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/kegiatan', formData);
      if (res.data.success) {
        alert('Agenda kegiatan berhasil dijadwalkan!');
        setShowModal(false);
        resetForm();
        fetchKegiatan();
      }
    } catch (err) {
      // Offline fallback
      const newItem = {
        ...formData,
        _id: Date.now(),
        id: Date.now(),
        status: 'akan_datang',
        pesertaHadir: [],
        penanggungJawab: { nama: user?.nama || 'Pengurus' },
      };
      setList([newItem, ...list]);
      alert('Agenda kegiatan berhasil disimpan!');
      setShowModal(false);
      resetForm();
    }
  };

  const handleRsvp = async (id) => {
    try {
      const res = await api.post(`/kegiatan/${id}/rsvp`);
      if (res.data.success) fetchKegiatan();
    } catch (err) {
      // Toggle lokal
      setList(
        list.map((item) => {
          if (item._id === id || item.id === id) {
            const arr = item.pesertaHadir || [];
            const hasUser = arr.some((p) => (p._id || p) === (user?._id || user?.id));
            const newArr = hasUser
              ? arr.filter((p) => (p._id || p) !== (user?._id || user?.id))
              : [...arr, { _id: user?._id || user?.id, nama: user?.nama }];
            return { ...item, pesertaHadir: newArr };
          }
          return item;
        })
      );
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/kegiatan/${id}`, { status });
      fetchKegiatan();
    } catch (err) {
      setList(
        list.map((item) => ((item._id === id || item.id === id) ? { ...item, status } : item))
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus agenda kegiatan ini?')) return;
    try {
      await api.delete(`/kegiatan/${id}`);
      fetchKegiatan();
    } catch (err) {
      setList(list.filter((item) => item._id !== id && item.id !== id));
    }
  };

  const isAttending = (kegiatan) =>
    Array.isArray(kegiatan?.pesertaHadir) &&
    kegiatan.pesertaHadir.some((p) => (p?._id || p?.id || p) === (user?._id || user?.id));

  const formatTanggal = (tgl) => {
    if (!tgl) return '-';
    try {
      return new Date(tgl).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return String(tgl);
    }
  };

  const statusLabel = (status) =>
    STATUS_LIST.find((s) => s.value === status)?.label || status;

  return (
    <div className="kegiatan-page">
      <div className="page-header">
        <div>
          <h2>📅 Kelola Kegiatan & Agenda Lingkungan</h2>
          <p>
            Jadwal kerja bakti, posyandu, rapat warga, pengajian, dan agenda gotong royong RT 001.
          </p>
        </div>
        {canManage && (
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            ➕ Jadwalkan Kegiatan
          </button>
        )}
      </div>

      {loading ? (
        <p className="loading-text">Memuat agenda kegiatan...</p>
      ) : !Array.isArray(list) || list.length === 0 ? (
        <div className="empty-card">
          <p>Belum ada agenda kegiatan lingkungan yang terjadwal.</p>
        </div>
      ) : (
        <div className="kegiatan-grid">
          {(Array.isArray(list) ? list : []).map((item) => {
            const hadir = Array.isArray(item.pesertaHadir) ? item.pesertaHadir.length : 0;
            return (
              <div key={item._id || item.id} className={`kegiatan-card ${item.status || 'akan_datang'}`}>
                <div className="kegiatan-top">
                  <span className="badge-kategori">{item.kategori}</span>
                  <span className={`badge-status ${item.status || 'akan_datang'}`}>
                    {statusLabel(item.status || 'akan_datang')}
                  </span>
                </div>

                <h3 className="kegiatan-title">{item.judul}</h3>

                <div className="kegiatan-meta">
                  <span>📆 {formatTanggal(item.tanggal)}</span>
                  <span>🕒 {item.waktu || '08:00 WIB'}</span>
                  <span>📍 {item.lokasi || 'Balai Pertemuan'}</span>
                  <span>👤 PJ: {item.penanggungJawab?.nama || 'Pengurus RT'}</span>
                </div>

                <p className="kegiatan-desc">{item.deskripsi}</p>

                <div className="kegiatan-footer">
                  <span className="peserta-count">🙋 {hadir} warga konfirmasi hadir</span>
                  {item.status !== 'dibatalkan' && (
                    <button
                      className={`btn-rsvp ${isAttending(item) ? 'active' : ''}`}
                      onClick={() => handleRsvp(item._id || item.id)}
                    >
                      {isAttending(item) ? '✔ Batal Hadir' : '🙌 Konfirmasi Hadir'}
                    </button>
                  )}
                </div>

                {canManage && (
                  <div className="kegiatan-admin-row">
                    <select
                      className="status-select"
                      value={item.status || 'akan_datang'}
                      onChange={(e) => handleStatusChange(item._id || item.id, e.target.value)}
                      title="Ubah status kegiatan"
                    >
                      {STATUS_LIST.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <button
                      className="btn-danger btn-sm"
                      onClick={() => handleDelete(item._id || item.id)}
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Jadwalkan Kegiatan (Admin) */}
      {showModal && canManage && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Jadwalkan Agenda Kegiatan Baru</h3>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Nama Kegiatan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Kerja Bakti Bersih Selokan"
                  value={formData.judul}
                  onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Kategori</label>
                  <select
                    value={formData.kategori}
                    onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                  >
                    {KATEGORI_LIST.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Tanggal Pelaksanaan</label>
                  <input
                    type="date"
                    required
                    value={formData.tanggal}
                    onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Waktu</label>
                  <input
                    type="text"
                    required
                    placeholder="07:30 - 11:00 WIB"
                    value={formData.waktu}
                    onChange={(e) => setFormData({ ...formData, waktu: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Lokasi</label>
                  <input
                    type="text"
                    required
                    placeholder="Balai Warga RT 001"
                    value={formData.lokasi}
                    onChange={(e) => setFormData({ ...formData, lokasi: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Deskripsi Kegiatan</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Jelaskan tujuan dan detail teknis kegiatan agar warga paham..."
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary">
                  Simpan Agenda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default KegiatanList;
