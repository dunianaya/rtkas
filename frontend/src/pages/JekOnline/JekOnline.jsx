import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './JekOnline.css';

const JekOnline = () => {
  const { user } = useAuth();
  const isAdminOrRw = ['admin', 'rw'].includes(user?.role);

  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRt, setSelectedRt] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  // Form Driver
  const [driverForm, setDriverForm] = useState({
    kendaraan: 'Honda Vario / Beat',
    platNomor: '',
    catatan: 'Siap antar jemput anak sekolah, belanja pasar, atau stasiun.',
    noHpWa: user?.noHp || '',
    rt: user?.rt || '001',
  });
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchDrivers = async () => {
    try {
      setLoading(true);
      let url = '/jek-online?';
      if (selectedRt !== 'all') url += `rt=${encodeURIComponent(selectedRt)}&`;
      if (statusFilter !== 'all') url += `status=${encodeURIComponent(statusFilter)}`;

      const res = await api.get(url);
      if (res.data.success) {
        setDrivers(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching drivers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, [selectedRt, statusFilter]);

  const handleRegisterDriver = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const res = await api.post('/jek-online', driverForm);
      if (res.data.success) {
        alert(res.data.message || 'Anda berhasil terdaftar sebagai Driver Jek-On!');
        setShowRegisterModal(false);
        fetchDrivers();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mendaftar sebagai driver');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleToggleStatus = async (newStatus) => {
    try {
      const res = await api.put('/jek-online/status', { status: newStatus });
      if (res.data.success) {
        fetchDrivers();
      }
    } catch (err) {
      alert('Gagal memperbarui status');
    }
  };

  const handleDeleteDriver = async (id, nama) => {
    if (!window.confirm(`Berhenti / nonaktifkan driver ${nama} dari Jek-On?`)) return;
    try {
      await api.delete(`/jek-online/${id}`);
      fetchDrivers();
    } catch (err) {
      alert('Gagal menonaktifkan driver');
    }
  };

  // Cek apakah user saat ini sudah terdaftar sebagai driver
  const myDriverProfile = drivers.find((d) => d.driverId === user?.id);

  return (
    <div className="jekon-page">
      {/* Header Halaman */}
      <div className="page-header">
        <div>
          <h2>🛵 Jek-On (Ojek Online Warga Lingkungan)</h2>
          <p>
            Layanan antar-jemput dan ojek warga sekitar lingkungan RT/RW. Cepat, aman, kenal tetangga sendiri, langsung order via WhatsApp.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {myDriverProfile ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fff', padding: '6px 12px', borderRadius: '8px', border: '1px solid #ccc' }}>
              <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Status Saya:</span>
              <select
                value={myDriverProfile.status}
                onChange={(e) => handleToggleStatus(e.target.value)}
                style={{ padding: '4px 8px', borderRadius: '6px', fontWeight: 'bold' }}
              >
                <option value="standby">🟢 STANDBY (Siap Terima Order)</option>
                <option value="sibuk">🟠 SIBUK (Sedang Narik)</option>
                <option value="offline">⚪ OFFLINE (Istirahat)</option>
              </select>
            </div>
          ) : (
            <button className="btn-primary" onClick={() => setShowRegisterModal(true)}>
              🛵 Daftar Jadi Driver Jek-On
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="search-bar-card" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600' }}>Filter RT Driver:</label>
          <select
            value={selectedRt}
            onChange={(e) => setSelectedRt(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }}
          >
            <option value="all">Semua RT</option>
            <option value="001">RT 01</option>
            <option value="002">RT 02</option>
            <option value="003">RT 03</option>
            <option value="004">RT 04</option>
            <option value="005">RT 05</option>
            <option value="006">RT 06</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600' }}>Status Ketersediaan:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }}
          >
            <option value="all">Semua Status</option>
            <option value="standby">🟢 Standby (Online)</option>
            <option value="sibuk">🟠 Sedang Narik</option>
            <option value="offline">⚪ Offline</option>
          </select>
        </div>
      </div>

      {/* Modal Pendaftaran Driver */}
      {showRegisterModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <h3>🛵 Pendaftaran Driver Jek-On Warga</h3>
            <p style={{ fontSize: '13px', color: '#666' }}>
              Daftarkan diri Anda untuk melayani jasa ojek dan antar jemput warga sekitar lingkungan RT/RW.
            </p>

            <form onSubmit={handleRegisterDriver}>
              <div className="form-group">
                <label>Jenis Kendaraan / Motor *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Honda Vario 125 Hitam"
                  value={driverForm.kendaraan}
                  onChange={(e) => setDriverForm({ ...driverForm, kendaraan: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Nomor Plat Motor (Opsional)</label>
                  <input
                    type="text"
                    placeholder="B 1234 XYZ"
                    value={driverForm.platNomor}
                    onChange={(e) => setDriverForm({ ...driverForm, platNomor: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Wilayah RT Pangkalan / Domisili</label>
                  <select
                    value={driverForm.rt}
                    onChange={(e) => setDriverForm({ ...driverForm, rt: e.target.value })}
                  >
                    <option value="001">RT 01</option>
                    <option value="002">RT 02</option>
                    <option value="003">RT 03</option>
                    <option value="004">RT 04</option>
                    <option value="005">RT 05</option>
                    <option value="006">RT 06</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Nomor WhatsApp untuk Terima Order *</label>
                <input
                  type="text"
                  required
                  placeholder="08123456789"
                  value={driverForm.noHpWa}
                  onChange={(e) => setDriverForm({ ...driverForm, noHpWa: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Catatan Layanan</label>
                <textarea
                  rows={2}
                  placeholder="Siap antar jemput sekolah, belanja pasar pagi, antar ke stasiun..."
                  value={driverForm.catatan}
                  onChange={(e) => setDriverForm({ ...driverForm, catatan: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowRegisterModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn-primary" disabled={submitLoading}>
                  {submitLoading ? 'Mendaftarkan...' : 'Aktifkan Akun Driver'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grid Driver Jek-On */}
      {loading ? (
        <p className="loading-text" style={{ marginTop: '20px' }}>Mencari driver Jek-On sekitar...</p>
      ) : drivers.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: '12px', marginTop: '20px' }}>
          <span style={{ fontSize: '48px' }}>🛵</span>
          <h3>Belum ada driver Jek-On di wilayah ini</h3>
          <p style={{ color: '#666' }}>Punya motor dan ingin menambah penghasilan sampingan di lingkungan RT?</p>
          <button className="btn-primary" onClick={() => setShowRegisterModal(true)}>
            🛵 Daftar Jadi Driver Pertama
          </button>
        </div>
      ) : (
        <div className="jekon-grid">
          {drivers.map((d) => {
            const cleanPhone = String(d.noHpWa || '').replace(/\D/g, '');
            const waPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.substring(1) : cleanPhone;
            const waText = encodeURIComponent(
              `Halo Bang/Kak ${d.namaDriver}, saya warga RT ${user?.rt || 'sekitar'}, mau order ojek Jek-On. Lokasi jemput di: ${user?.blokRumah || 'lingkungan RT'}. Apakah saat ini standby?`
            );
            const waLink = `https://wa.me/${waPhone}?text=${waText}`;

            return (
              <div key={d.id} className="jekon-card">
                <div className="jekon-header">
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', color: '#1565c0' }}>
                      🛵 {d.namaDriver}
                    </h3>
                    <span style={{ fontSize: '12px', color: '#666' }}>
                      RT {d.rt} {d.driver?.blokRumah ? `• Blok ${d.driver.blokRumah}` : ''}
                    </span>
                  </div>
                  <span className={`jekon-status-badge ${d.status}`}>
                    {d.status === 'standby' ? '🟢 STANDBY' : d.status === 'sibuk' ? '🟠 SIBUK' : '⚪ OFFLINE'}
                  </span>
                </div>

                <div style={{ fontSize: '13px', margin: '6px 0', color: '#333' }}>
                  🏍️ <strong>Kendaraan:</strong> {d.kendaraan} {d.platNomor ? `(${d.platNomor})` : ''}
                </div>

                <p style={{ fontSize: '12px', color: '#666', fontStyle: 'italic', margin: '4px 0 10px 0', minHeight: '36px' }}>
                  "{d.catatan || 'Siap melayani kebutuhan transportasi warga lingkungan.'}"
                </p>

                <a href={waLink} target="_blank" rel="noreferrer" className="jekon-btn-order">
                  💬 Order Ojek via WhatsApp
                </a>

                {(d.driverId === user?.id || isAdminOrRw) && (
                  <div style={{ marginTop: '10px', textAlign: 'right' }}>
                    <button
                      type="button"
                      className="btn-danger btn-sm"
                      style={{ fontSize: '11px', padding: '2px 6px' }}
                      onClick={() => handleDeleteDriver(d.id, d.namaDriver)}
                    >
                      Hapus Driver
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default JekOnline;

