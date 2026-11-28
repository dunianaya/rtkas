import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import PanicButton from '../../components/PanicButton/PanicButton';
import DashboardCharts from '../../components/Charts/DashboardCharts';
import api from '../../services/api';
import './Dashboard.css';

const Dashboard = ({ setActiveTab }) => {
  const { user, can } = useAuth();
  const [stats, setStats] = useState({
    totalWarga: 0,
    saldoKas: 0,
    suratPending: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [kasRes, suratRes, wargaRes] = await Promise.allSettled([
          api.get('/kas'),
          api.get('/surat'),
          can('warga') ? api.get('/warga') : Promise.resolve({ data: { count: '-' } }),
        ]);

        const saldoKas = kasRes.status === 'fulfilled' ? kasRes.value.data.summary?.saldoAkhir || 0 : 0;
        const suratPending =
          suratRes.status === 'fulfilled'
            ? suratRes.value.data.data?.filter((s) => s.status === 'pending').length || 0
            : 0;
        const totalWarga =
          wargaRes.status === 'fulfilled' ? wargaRes.value.data?.count || '-' : '-';

        setStats({ saldoKas, suratPending, totalWarga });
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="dashboard-page">
      {/* Panic Button Component */}
      <section className="section-panic">
        <PanicButton />
      </section>

      {/* Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon icon-blue">💰</div>
          <div className="stat-details">
            <span className="stat-label">Saldo Kas RT Terkini</span>
            <span className="stat-value text-green">
              {loading ? '...' : formatRupiah(stats.saldoKas)}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon icon-yellow">📄</div>
          <div className="stat-details">
            <span className="stat-label">Surat Butuh Approval</span>
            <span className="stat-value">{loading ? '...' : `${stats.suratPending} Surat`}</span>
          </div>
        </div>

        {can('warga') && (
          <div className="stat-card">
            <div className="stat-icon icon-purple">👥</div>
            <div className="stat-details">
              <span className="stat-label">Total Kepala/Warga</span>
              <span className="stat-value">{loading ? '...' : `${stats.totalWarga} Jiwa`}</span>
            </div>
          </div>
        )}
      </div>

      {/* Grafik Ringkasan (SVG/CSS murni) */}
      <section className="section-charts">
        <DashboardCharts />
      </section>

      {/* Quick Action Buttons */}
      <div className="quick-actions-card">
        <h3>Akses Cepat Layanan</h3>
        <div className="quick-action-btns">
          <button className="btn-action" onClick={() => setActiveTab('surat')}>
            <span className="action-emoji">📝</span>
            <div>
              <strong>Permohonan Surat</strong>
              <small>Cetak surat pengantar RT resmi (PDF)</small>
            </div>
          </button>

          <button className="btn-action" onClick={() => setActiveTab('kas')}>
            <span className="action-emoji">📊</span>
            <div>
              <strong>Laporan Keuangan & Iuran</strong>
              <small>Cek transparansi kas masuk & keluar</small>
            </div>
          </button>

          <button className="btn-action" onClick={() => setActiveTab('galangdana')}>
            <span className="action-emoji">🤝</span>
            <div>
              <strong>Galang Bantuan Warga</strong>
              <small>Program solidaritas & donasi sosial tetangga</small>
            </div>
          </button>

          <button className="btn-action" onClick={() => setActiveTab('ronda')}>
            <span className="action-emoji">🛡️</span>
            <div>
              <strong>Jadwal Ronda Malam</strong>
              <small>Piket siskamling & keamanan lingkungan</small>
            </div>
          </button>

          <button className="btn-action" onClick={() => setActiveTab('kegiatan')}>
            <span className="action-emoji">📅</span>
            <div>
              <strong>Kelola Kegiatan Lingkungan</strong>
              <small>Kerja bakti, posyandu & agenda warga</small>
            </div>
          </button>

          <button className="btn-action" onClick={() => setActiveTab('arisan')}>
            <span className="action-emoji">🎲</span>
            <div>
              <strong>Arisan Warga</strong>
              <small>Kocokan arisan adil & transparan</small>
            </div>
          </button>

          {can('warga') && (
            <button className="btn-action" onClick={() => setActiveTab('warga')}>
              <span className="action-emoji">📑</span>
              <div>
                <strong>Kelola Data Warga</strong>
                <small>Update data NIK, No HP, dan kontak darurat</small>
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
