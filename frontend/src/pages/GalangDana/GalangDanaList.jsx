import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './GalangDana.css';

const DEFAULT_CAMPAIGNS = [
  {
    _id: 1,
    id: 1,
    judul: 'Bantuan Pengobatan Ananda Rizky (Sakit DBD)',
    kategori: 'Bantuan Medis / Sakit',
    targetDonasi: 5000000,
    terkumpul: 3750000,
    penerimaManfaat: 'Kel. Bpk. Hendarto (Blok B2 No. 04)',
    deskripsi: 'Penggalangan dana sukarela untuk membantu biaya rawat inap dan pengobatan DBD adik Rizky di RSUD.',
    status: 'aktif',
    donatur: [{ nama: 'Bambang S.' }, { nama: 'Ahmad Fauzi' }, { nama: 'Hamba Allah' }],
  },
  {
    _id: 2,
    id: 2,
    judul: 'Santunan Duka Cita & Tahlil Bpk. H. Sukirno',
    kategori: 'Santunan Musibah & Duka',
    targetDonasi: 3000000,
    terkumpul: 3000000,
    penerimaManfaat: 'Keluarga Ahli Waris Almarhum (Blok A3 No. 02)',
    deskripsi: 'Bantuan gotong royong warga untuk santunan pemakaman dan tahlil keluarga yang berduka.',
    status: 'selesai',
    donatur: [{ nama: 'Pengurus RT' }, { nama: 'Warga Blok A' }],
  },
];

const GalangDanaList = () => {
  const { user } = useAuth();
  const canManage = ['admin', 'rw', 'rt', 'sekretaris'].includes(user?.role);
  const [list, setList] = useState(DEFAULT_CAMPAIGNS);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  // Form State Donasi
  const [nominalDonasi, setNominalDonasi] = useState('');
  const [doaPesan, setDoaPesan] = useState('');
  const [donasiLoading, setDonasiLoading] = useState(false);

  // Form State Buat Galang Dana Baru (Admin)
  const [formData, setFormData] = useState({
    judul: '',
    kategori: 'Bantuan Medis / Sakit',
    targetDonasi: '',
    penerimaManfaat: '',
    deskripsi: '',
  });

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const res = await api.get('/galang-dana');
      if (res.data && res.data.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        setList(res.data.data);
      }
    } catch (err) {
      console.warn('API /galang-dana offline, menggunakan fallback lokal:', err);
      setList(DEFAULT_CAMPAIGNS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/galang-dana', formData);
      if (res.data.success) {
        alert('Program galang bantuan berhasil diterbitkan!');
        setShowCreateModal(false);
        setFormData({
          judul: '',
          kategori: 'Bantuan Medis / Sakit',
          targetDonasi: '',
          penerimaManfaat: '',
          deskripsi: '',
        });
        fetchCampaigns();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal membuat program');
    }
  };

  const handleKirimDonasi = async (e) => {
    e.preventDefault();
    if (!nominalDonasi || Number(nominalDonasi) < 1000) {
      alert('Nominal donasi minimal Rp 1.000');
      return;
    }

    setDonasiLoading(true);
    try {
      const res = await api.post(`/galang-dana/${selectedCampaign._id}/donasi`, {
        jumlah: nominalDonasi,
        doa: doaPesan,
      });

      if (res.data.success) {
        alert('Alhamdulillah, donasi Anda berhasil dicatat. Terima kasih atas kepedulian Anda!');
        setSelectedCampaign(null);
        setNominalDonasi('');
        setDoaPesan('');
        fetchCampaigns();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengirim donasi');
    } finally {
      setDonasiLoading(false);
    }
  };

  const handleTutupProgram = async (id) => {
    if (!window.confirm('Tutup penggalangan bantuan ini?')) return;
    try {
      await api.put(`/galang-dana/${id}/status`, { status: 'selesai' });
      fetchCampaigns();
    } catch (err) {
      alert('Gagal menutup penggalangan dana');
    }
  };

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  return (
    <div className="galang-page">
      <div className="page-header">
        <div>
          <h2>🤝 Galang Bantuan Warga (Solidaritas Sosial)</h2>
          <p>Gotong royong membantu tetangga yang sakit, tertimpa musibah duka, atau santunan yatim.</p>
        </div>
        {canManage && (
          <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
            ➕ Buka Penggalangan Baru
          </button>
        )}
      </div>

      {loading ? (
        <p className="loading-text">Memuat program bantuan...</p>
      ) : !Array.isArray(list) || list.length === 0 ? (
        <div className="empty-card">
          <p>Belum ada program penggalangan bantuan yang aktif saat ini.</p>
        </div>
      ) : (
        <div className="campaign-grid">
          {(Array.isArray(list) ? list : []).map((item) => {
            const percentage = Math.min(Math.round((item.terkumpul / item.targetDonasi) * 100), 100);
            return (
              <div key={item._id} className={`campaign-card ${item.status === 'selesai' ? 'closed' : ''}`}>
                <div className="campaign-badge-row">
                  <span className="badge-kategori">{item.kategori}</span>
                  <span className={`badge ${item.status === 'aktif' ? 'badge-approved' : 'badge-rejected'}`}>
                    {item.status === 'aktif' ? '🟢 Berlangsung' : '🏁 Ditutup'}
                  </span>
                </div>

                <h3 className="campaign-title">{item.judul}</h3>
                <p className="campaign-penerima">
                  Penerima Manfaat: <strong>{item.penerimaManfaat}</strong>
                </p>
                <p className="campaign-desc">{item.deskripsi}</p>

                {/* Progress Bar */}
                <div className="progress-container">
                  <div className="progress-bar-bg">
                    <div className="progress-bar-fill" style={{ width: `${percentage}%` }}></div>
                  </div>
                  <div className="progress-labels">
                    <span>Terkumpul: <strong>{formatRupiah(item.terkumpul)}</strong></span>
                    <span>Target: {formatRupiah(item.targetDonasi)}</span>
                  </div>
                </div>

                {/* Donatur Preview */}
                <div className="donatur-preview">
                  <small>❤️ {item.donatur?.length || 0} Warga Dermawan telah berdonasi</small>
                </div>

                {/* Action Buttons */}
                <div className="campaign-actions">
                  {item.status === 'aktif' && (
                    <button
                      className="btn-donasi"
                      onClick={() => setSelectedCampaign(item)}
                    >
                      💖 Salurkan Donasi
                    </button>
                  )}
                  {canManage && item.status === 'aktif' && (
                    <button
                      className="btn-danger btn-sm"
                      onClick={() => handleTutupProgram(item._id)}
                    >
                      Tutup
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Salurkan Donasi */}
      {selectedCampaign && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>💖 Salurkan Bantuan Donasi</h3>
            <p className="modal-sub">Untuk: <strong>{selectedCampaign.judul}</strong></p>

            <form onSubmit={handleKirimDonasi}>
              <div className="form-group">
                <label>Nominal Donasi (Rp)</label>
                <input
                  type="number"
                  required
                  placeholder="Contoh: 100000"
                  value={nominalDonasi}
                  onChange={(e) => setNominalDonasi(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Doa / Pesan Kebaikan untuk Penerima</label>
                <textarea
                  rows={3}
                  placeholder="Tuliskan doa agar lekas sembuh atau kalimat penyemangat..."
                  value={doaPesan}
                  onChange={(e) => setDoaPesan(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setSelectedCampaign(null)}
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary" disabled={donasiLoading}>
                  {donasiLoading ? 'Mengirim...' : 'Kirim Donasi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Buat Program Baru (Admin) */}
      {showCreateModal && canManage && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Buka Program Galang Bantuan Warga</h3>
            <form onSubmit={handleCreateCampaign}>
              <div className="form-group">
                <label>Judul Penggalangan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Bantuan Pengobatan Warga Sakit Keras"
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
                    <option value="Bantuan Medis / Sakit">Bantuan Medis / Sakit</option>
                    <option value="Santunan Duka">Santunan Duka</option>
                    <option value="Bencana / Musibah">Bencana / Musibah</option>
                    <option value="Anak Yatim & Dhuafa">Anak Yatim & Dhuafa</option>
                    <option value="Fasilitas Umum">Fasilitas Umum</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Target Donasi (Rp)</label>
                  <input
                    type="number"
                    required
                    placeholder="Contoh: 5000000"
                    value={formData.targetDonasi}
                    onChange={(e) => setFormData({ ...formData, targetDonasi: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Nama Penerima Manfaat</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Bpk. Ahmad (Warga Blok B3)"
                  value={formData.penerimaManfaat}
                  onChange={(e) => setFormData({ ...formData, penerimaManfaat: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Deskripsi & Kronologi Singkat</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Jelaskan kondisi warga yang membutuhkan bantuan agar transparan..."
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary">
                  Terbitkan Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GalangDanaList;
