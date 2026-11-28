import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './Persetujuan.css';

const ROLE_LABELS = {
  admin: '👑 Super Admin',
  rt: '🛡️ RT',
  sekretaris: '📝 Sekretaris',
  warga: '👤 Warga',
};

// Halaman persetujuan akun baru (khusus Super Admin & RT):
// - Pendaftaran mandiri: bisa disetujui Super Admin ATAU RT.
// - Akun buatan RT: hanya Super Admin yang bisa memutuskan.
const PersetujuanAkun = () => {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const fetchPending = async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/pending');
      if (res.data.success) setList(res.data.data);
    } catch (err) {
      console.error('Error fetch pending:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleDecide = async (id, aksi) => {
    const label = aksi === 'approve' ? 'SETUJUI' : 'TOLAK';
    if (!window.confirm(`Yakin ingin ${label} pendaftaran akun ini?`)) return;
    try {
      setActionId(id);
      const res = await api.put(`/auth/${id}/${aksi}`);
      if (res.data.success) alert(res.data.message);
      fetchPending();
    } catch (err) {
      alert(err.response?.data?.message || `Gagal ${label} akun`);
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="persetujuan-page">
      <div className="page-header">
        <div>
          <h2>✅ Persetujuan Akun Baru</h2>
          <p>
            Pendaftaran mandiri menunggu persetujuan Super Admin / RT. Akun yang dibuat oleh RT
            hanya bisa disetujui Super Admin.
          </p>
        </div>
        <span className="pending-count">{list.length} Menunggu</span>
      </div>

      {loading ? (
        <p className="loading-text">Memuat daftar pendaftar...</p>
      ) : list.length === 0 ? (
        <div className="empty-card">
          <p>🎉 Tidak ada pendaftaran yang menunggu persetujuan.</p>
        </div>
      ) : (
        <div className="persetujuan-list">
          {list.map((item) => {
            const dibuatRT = item.dibuatOleh && item.dibuatOleh.role === 'rt';
            // RT hanya boleh memutuskan akun mandiri (bukan buatan RT)
            const bolehPutus = !(user?.role === 'rt' && dibuatRT);
            return (
              <div key={item._id} className="persetujuan-card">
                <div className="persetujuan-info">
                  <h3>{item.nama}</h3>
                  <p className="persetujuan-meta">
                    NIK: {item.nik} • {item.blokRumah}
                  </p>
                  <p className="persetujuan-meta">
                    📱 {item.noHp} • {item.statusKependudukan}
                  </p>
                  <p className="persetujuan-meta">
                    Mendaftar:{' '}
                    {item.dibuatOleh
                      ? `dibuat oleh ${item.dibuatOleh.nama} (${ROLE_LABELS[item.dibuatOleh.role] || item.dibuatOleh.role})`
                      : 'pendaftaran mandiri oleh warga'}
                  </p>
                  <p className="persetujuan-tanggal">
                    {new Date(item.createdAt).toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="persetujuan-actions">
                  {bolehPutus ? (
                    <>
                      <button
                        className="btn-approve"
                        disabled={actionId === item._id}
                        onClick={() => handleDecide(item._id, 'approve')}
                      >
                        ✅ Setujui
                      </button>
                      <button
                        className="btn-reject"
                        disabled={actionId === item._id}
                        onClick={() => handleDecide(item._id, 'reject')}
                      >
                        ❌ Tolak
                      </button>
                    </>
                  ) : (
                    <span className="note-superadmin">
                      🔒 Keputusan akun buatan RT hanya oleh Super Admin
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PersetujuanAkun;
