import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './Ronda.css';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const DEFAULT_RONDA = [
  {
    _id: 1,
    id: 1,
    hari: 'Senin',
    namaRegu: 'Regu Garuda (RT 001)',
    jamMulai: '22:00',
    jamSelesai: '04:00',
    lokasiPos: 'Pos Kamling Utama Blok A',
    koordinator: { nama: 'Bambang Sutrisno', blokRumah: 'Blok A1 No. 01' },
    anggota: [{ _id: 101, nama: 'Ahmad Fauzi', blokRumah: 'Blok B2 No. 04' }],
    catatan: 'Patroli berkala tiap 2 jam sekali dan membunyikan tiang lonceng pos.',
  },
  {
    _id: 2,
    id: 2,
    hari: 'Rabu',
    namaRegu: 'Regu Rajawali (RT 001)',
    jamMulai: '22:00',
    jamSelesai: '04:00',
    lokasiPos: 'Pos Kamling Utama Blok A',
    koordinator: { nama: 'Darmawan', blokRumah: 'Blok A2 No. 05' },
    anggota: [{ _id: 102, nama: 'Budi Santoso', blokRumah: 'Blok C1 No. 08' }],
    catatan: 'Pintu portal gang ditutup pukul 23:00 WIB.',
  },
  {
    _id: 3,
    id: 3,
    hari: 'Sabtu',
    namaRegu: 'Regu Elang Malam (RT 001)',
    jamMulai: '21:30',
    jamSelesai: '04:30',
    lokasiPos: 'Pos Satpam Gerbang Depan',
    koordinator: { nama: 'H. Muhammad Ilyas', blokRumah: 'Blok A1 No. 00' },
    anggota: [{ _id: 103, nama: 'Warga Giliran Sabtu', blokRumah: 'Blok B' }],
    catatan: 'Malam minggu siaga penuh terhadap kendaraan tamu masuk.',
  },
];

const RondaList = () => {
  const { user } = useAuth();
  const canManage = ['admin', 'rw', 'rt', 'sekretaris'].includes(user?.role);
  const [rondaList, setRondaList] = useState(DEFAULT_RONDA);
  const [wargaList, setWargaList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    hari: 'Senin',
    namaRegu: '',
    koordinator: '',
    anggota: [],
    jamMulai: '22:00',
    jamSelesai: '04:00',
    lokasiPos: 'Pos Kamling Utama RT 001',
    catatan: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [rondaRes, wargaRes] = await Promise.allSettled([
        api.get('/ronda'),
        api.get('/warga'),
      ]);

      if (rondaRes.status === 'fulfilled' && rondaRes.value.data && rondaRes.value.data.success && Array.isArray(rondaRes.value.data.data) && rondaRes.value.data.data.length > 0) {
        setRondaList(rondaRes.value.data.data);
      }
      if (wargaRes.status === 'fulfilled' && wargaRes.value.data && wargaRes.value.data.success && Array.isArray(wargaRes.value.data.data)) {
        setWargaList(wargaRes.value.data.data);
        if (wargaRes.value.data.data.length > 0 && !formData.koordinator) {
          setFormData((prev) => ({ ...prev, koordinator: wargaRes.value.data.data[0]._id || wargaRes.value.data.data[0].id }));
        }
      }
    } catch (err) {
      console.warn('API /ronda offline, menggunakan data fallback lokal:', err);
      setRondaList(DEFAULT_RONDA);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateRonda = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/ronda', formData);
      if (res.data.success) {
        alert('Jadwal ronda berhasil ditambahkan!');
        setShowModal(false);
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambahkan jadwal');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus jadwal ronda ini?')) return;
    try {
      await api.delete(`/ronda/${id}`);
      fetchData();
    } catch (err) {
      alert('Gagal menghapus jadwal');
    }
  };

  return (
    <div className="ronda-page">
      <div className="page-header">
        <div>
          <h2>🛡️ Jadwal Siskamling & Ronda Malam</h2>
          <p>Penugasan piket malam warga untuk menjaga keamanan dan ketertiban lingkungan RT 001.</p>
        </div>
        {canManage && (
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            ➕ Buat Jadwal Baru
          </button>
        )}
      </div>

      {loading ? (
        <p className="loading-text">Memuat jadwal ronda...</p>
      ) : (
        <div className="ronda-days-grid">
          {DAYS.map((day) => {
            const shiftList = (Array.isArray(rondaList) ? rondaList : []).filter((r) => r.hari === day);
            return (
              <div key={day} className="day-column-card">
                <div className="day-header">
                  <h3>{day}</h3>
                  <span className="shift-count">{shiftList.length} Regu</span>
                </div>

                {shiftList.length === 0 ? (
                  <div className="empty-day-shift">
                    <small>Tidak ada jadwal ronda terjadwal</small>
                  </div>
                ) : (
                  <div className="shift-cards-container">
                    {shiftList.map((shift) => (
                      <div key={shift._id || shift.id} className="shift-card">
                        <div className="shift-top">
                          <strong>{shift.namaRegu}</strong>
                          {canManage && (
                            <button
                              className="btn-del-sm"
                              onClick={() => handleDelete(shift._id || shift.id)}
                              title="Hapus Shift"
                            >
                              ✕
                            </button>
                          )}
                        </div>

                        <div className="shift-time">
                          🕒 {shift.jamMulai} - {shift.jamSelesai} WIB
                        </div>

                        <div className="shift-pos">
                          📍 {shift.lokasiPos}
                        </div>

                        <div className="shift-officers">
                          <span className="label-officers">Koordinator Regu:</span>
                          <div className="officer-badge koordinator">
                            👑 {shift.koordinator?.nama || 'Belum diset'} ({shift.koordinator?.blokRumah || 'RT 001'})
                          </div>

                          {shift.anggota && shift.anggota.length > 0 && (
                            <>
                              <span className="label-officers" style={{ marginTop: '8px' }}>
                                Anggota Piket:
                              </span>
                              <div className="members-list">
                                {(Array.isArray(shift.anggota) ? shift.anggota : []).map((ang, aIdx) => (
                                  <div key={ang?._id || aIdx} className="officer-badge">
                                    👤 {ang?.nama || (typeof ang === 'string' ? ang : 'Warga')} ({ang?.blokRumah || 'RT 001'})
                                  </div>
                                ))}
                              </div>
                            </>
                          )}
                        </div>

                        {shift.catatan && (
                          <div className="shift-note">
                            <small>💡 {shift.catatan}</small>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah Jadwal Ronda (Admin) */}
      {showModal && canManage && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Tambah Penugasan Ronda Baru</h3>
            <form onSubmit={handleCreateRonda}>
              <div className="form-row">
                <div className="form-group">
                  <label>Hari</label>
                  <select
                    value={formData.hari}
                    onChange={(e) => setFormData({ ...formData, hari: e.target.value })}
                  >
                    {DAYS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Nama Regu</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Regu Macan (Blok A-B)"
                    value={formData.namaRegu}
                    onChange={(e) => setFormData({ ...formData, namaRegu: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Koordinator Regu (Ketua Regu)</label>
                <select
                  value={formData.koordinator}
                  onChange={(e) => setFormData({ ...formData, koordinator: e.target.value })}
                  required
                >
                  <option value="">Pilih Warga...</option>
                  {wargaList.map((w) => (
                    <option key={w._id} value={w._id}>
                      {w.nama} - {w.blokRumah}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Jam Mulai</label>
                  <input
                    type="text"
                    placeholder="22:00"
                    value={formData.jamMulai}
                    onChange={(e) => setFormData({ ...formData, jamMulai: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Jam Selesai</label>
                  <input
                    type="text"
                    placeholder="04:00"
                    value={formData.jamSelesai}
                    onChange={(e) => setFormData({ ...formData, jamSelesai: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Lokasi Pos Kamling</label>
                <input
                  type="text"
                  placeholder="Pos Kamling Blok B"
                  value={formData.lokasiPos}
                  onChange={(e) => setFormData({ ...formData, lokasiPos: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Instruksi / Catatan Patroli</label>
                <input
                  type="text"
                  placeholder="Contoh: Kunci portal jam 23:00, patroli setiap 1 jam"
                  value={formData.catatan}
                  onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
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
                  Simpan Jadwal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RondaList;
