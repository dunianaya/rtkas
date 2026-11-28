import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './LogAktivitas.css';

const LogAktivitas = () => {
  const { user } = useAuth();
  const isAdminOrRw = ['admin', 'rw'].includes(user?.role);

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState('all');
  const [selectedAction, setSelectedAction] = useState('all');
  const [selectedRt, setSelectedRt] = useState('all');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      let url = `/logs?search=${encodeURIComponent(searchTerm)}&`;
      if (selectedModule !== 'all') url += `module=${encodeURIComponent(selectedModule)}&`;
      if (selectedAction !== 'all') url += `action=${encodeURIComponent(selectedAction)}&`;
      if (selectedRt !== 'all') url += `rt=${encodeURIComponent(selectedRt)}&`;

      const res = await api.get(url);
      if (res.data.success) {
        setLogs(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [searchTerm, selectedModule, selectedAction, selectedRt]);

  return (
    <div className="log-page">
      <div className="page-header">
        <div>
          <h2>📋 Monitoring Log Perubahan Data (Audit Trail)</h2>
          <p>
            Rekaman aktivitas lengkap sistem: siapa yang mengubah, menambah, menghapus, atau melakukan aksi darurat/closing pada data RT/RW.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="search-bar-card" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Cari user, keterangan perubahan, atau data ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: '1 1 250px' }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600' }}>Modul:</label>
          <select
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }}
          >
            <option value="all">Semua Modul</option>
            <option value="Warga">Data Warga</option>
            <option value="Kas">Kas & Iuran</option>
            <option value="Surat">Surat Pengantar</option>
            <option value="Template Surat">Template Surat</option>
            <option value="Pas-On">Pas-On</option>
            <option value="Jek-On">Jek-On</option>
            <option value="SOS Panic Button">SOS Panic</option>
            <option value="Autentikasi">Autentikasi / Akun</option>
            <option value="WhatsApp Broadcast">WA Broadcast</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600' }}>Aksi:</label>
          <select
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }}
          >
            <option value="all">Semua Aksi</option>
            <option value="CREATE">CREATE (Tambah)</option>
            <option value="UPDATE">UPDATE (Ubah)</option>
            <option value="DELETE">DELETE (Hapus)</option>
            <option value="CLOSING">CLOSING (Tutup Buku)</option>
            <option value="APPROVE">APPROVE (Setujui)</option>
            <option value="REJECT">REJECT (Tolak)</option>
            <option value="LOGIN">LOGIN (Masuk)</option>
            <option value="SOS">SOS (Alarm Darurat)</option>
          </select>
        </div>

        {isAdminOrRw && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: '600' }}>Wilayah RT:</label>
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
        )}
      </div>

      {/* Tabel Log Aktivitas */}
      <div className="log-table-card">
        {loading ? (
          <p className="loading-text">Memuat rekaman log aktivitas...</p>
        ) : logs.length === 0 ? (
          <p className="empty-text">Tidak ada catatan aktivitas yang sesuai filter.</p>
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Waktu & Tanggal</th>
                  <th>User Pelaksana</th>
                  <th>Role & RT</th>
                  <th>Aksi</th>
                  <th>Modul</th>
                  <th>Rincian Aktivitas / Perubahan Data</th>
                  <th>IP Address</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <div>{new Date(log.createdAt).toLocaleDateString('id-ID')}</div>
                      <small style={{ color: '#888' }}>
                        {new Date(log.createdAt).toLocaleTimeString('id-ID')} WIB
                      </small>
                    </td>
                    <td>
                      <strong>{log.namaUser}</strong>
                    </td>
                    <td>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#1565c0' }}>
                        {log.role?.toUpperCase()}
                      </span>
                      {log.rt && log.rt !== '-' && (
                        <div style={{ fontSize: '11px', color: '#666' }}>RT {log.rt}</div>
                      )}
                    </td>
                    <td>
                      <span className={`log-badge-action ${log.action}`}>
                        {log.action}
                      </span>
                    </td>
                    <td>
                      <strong>{log.module}</strong>
                    </td>
                    <td>
                      <div style={{ fontSize: '13px', lineHeight: '1.4' }}>
                        {log.detail}
                      </div>
                    </td>
                    <td>
                      <small style={{ color: '#777', fontFamily: 'monospace' }}>
                        {log.ipAddress || '-'}
                      </small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default LogAktivitas;

