import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import BarChart, { formatCompact } from './BarChart';
import DonutChart from './DonutChart';
import './Charts.css';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const formatRupiah = (val) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val || 0);

/**
 * Kumpulan grafik ringkasan dashboard: arus kas bulanan, status surat,
 * jadwal ronda per hari, dan progres galang bantuan warga.
 * Semua grafik dibuat dengan SVG/CSS murni (tanpa library chart eksternal).
 */
const DashboardCharts = () => {
  const [kas, setKas] = useState([]);
  const [surat, setSurat] = useState([]);
  const [ronda, setRonda] = useState([]);
  const [galangDana, setGalangDana] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCharts = async () => {
      const [kasRes, suratRes, rondaRes, galRes] = await Promise.allSettled([
        api.get('/kas'),
        api.get('/surat'),
        api.get('/ronda'),
        api.get('/galang-dana'),
      ]);

      if (kasRes.status === 'fulfilled') setKas(kasRes.value.data?.data || []);
      if (suratRes.status === 'fulfilled') setSurat(suratRes.value.data?.data || []);
      if (rondaRes.status === 'fulfilled') setRonda(rondaRes.value.data?.data || []);
      if (galRes.status === 'fulfilled') setGalangDana(galRes.value.data?.data || []);

      setLoading(false);
    };

    loadCharts();
  }, []);

  // --- 1. Arus Kas 6 Bulan Terakhir -------------------------------------
  const buildKasChart = () => {
    const now = new Date();
    const labels = [];
    const masuk = [];
    const keluar = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      labels.push(MONTH_LABELS[d.getMonth()]);

      const items = kas.filter((item) => {
        const itemDate = new Date(item.tanggal);
        return `${itemDate.getFullYear()}-${itemDate.getMonth()}` === key;
      });

      masuk.push(items.filter((it) => it.tipe === 'masuk').reduce((a, c) => a + c.jumlah, 0));
      keluar.push(items.filter((it) => it.tipe === 'keluar').reduce((a, c) => a + c.jumlah, 0));
    }

    return { labels, masuk, keluar };
  };

  // --- 2. Status Surat Pengantar ----------------------------------------
  const buildSuratChart = () => [
    { label: 'Menunggu', value: surat.filter((s) => s.status === 'pending').length, color: '#d97706' },
    { label: 'Disetujui', value: surat.filter((s) => s.status === 'approved').length, color: '#16a34a' },
    { label: 'Ditolak', value: surat.filter((s) => s.status === 'rejected').length, color: '#dc2626' },
  ];

  // --- 3. Jadwal Ronda per Hari -----------------------------------------
  const buildRondaChart = () =>
    DAYS.map((day) => ({
      label: day,
      total: ronda.filter((r) => r.hari === day).length,
    }));

  // --- 4. Progres Galang Dana -------------------------------------------
  const buildGalangList = () =>
    galangDana
      .slice()
      .sort(
        (a, b) =>
          (b.terkumpul || 0) / (b.targetDonasi || 1) -
          (a.terkumpul || 0) / (a.targetDonasi || 1)
      )
      .slice(0, 4);

  const kasChart = buildKasChart();
  const suratChart = buildSuratChart();
  const rondaChart = buildRondaChart();
  const galangList = buildGalangList();

  const totalSurat = suratChart.reduce((a, c) => a + c.value, 0);
  const maxRonda = Math.max(...rondaChart.map((r) => r.total), 1);
  const totalRegu = rondaChart.reduce((a, c) => a + c.total, 0);
  const totalTerkumpul = galangDana.reduce((a, c) => a + (c.terkumpul || 0), 0);

  if (loading) {
    return <p className="loading-text">Memuat grafik ringkasan...</p>;
  }

  return (
    <>
      <h3 className="charts-section-title">📈 Ringkasan Visual Lingkungan</h3>

      <div className="charts-grid">
        {/* ===== Arus Kas 6 Bulan ===== */}
        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <h3>Arus Kas 6 Bulan Terakhir</h3>
              <p>Perbandingan pemasukan &amp; pengeluaran kas RT per bulan</p>
            </div>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: '#16a34a' }}></span> Masuk
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: '#dc2626' }}></span> Keluar
              </span>
            </div>
          </div>

          <BarChart
            labels={kasChart.labels}
            series={[
              { name: 'Masuk', color: '#16a34a', data: kasChart.masuk },
              { name: 'Keluar', color: '#dc2626', data: kasChart.keluar },
            ]}
            height={250}
          />
        </div>

        {/* ===== Status Surat ===== */}
        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <h3>Status Surat Pengantar</h3>
              <p>Distribusi permohonan surat warga</p>
            </div>
          </div>

          {totalSurat === 0 ? (
            <p className="chart-empty">Belum ada permohonan surat.</p>
          ) : (
            <DonutChart data={suratChart} centerLabel="Total Surat" centerValue={totalSurat} />
          )}
        </div>

        {/* ===== Jadwal Ronda per Hari ===== */}
        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <h3>Sebaran Regu Ronda per Hari</h3>
              <p>
                Total <strong>{totalRegu} regu</strong> terjadwal dalam sepekan
              </p>
            </div>
          </div>

          {totalRegu === 0 ? (
            <p className="chart-empty">Belum ada jadwal ronda.</p>
          ) : (
            <div className="mini-bar-list">
              {rondaChart.map((r) => (
                <div key={r.label} className="mini-bar-row">
                  <span>{r.label}</span>
                  <div className="mini-bar-track">
                    <div
                      className={`mini-bar-fill ${r.total > 0 ? 'aktif' : ''}`}
                      style={{ width: `${(r.total / maxRonda) * 100}%` }}
                    ></div>
                  </div>
                  <span className="mini-bar-value">{r.total} regu</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ===== Progres Galang Dana ===== */}
        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <h3>Progres Galang Bantuan</h3>
              <p>
                Total terkumpul <strong>{formatCompact(totalTerkumpul)}</strong> dari{' '}
                {galangDana.length} program
              </p>
            </div>
          </div>

          {galangList.length === 0 ? (
            <p className="chart-empty">Belum ada program galang bantuan.</p>
          ) : (
            <div className="progress-list">
              {galangList.map((item) => {
                const percent = Math.min(
                  Math.round(((item.terkumpul || 0) / (item.targetDonasi || 1)) * 100),
                  100
                );
                return (
                  <div key={item._id}>
                    <div className="progress-item-top">
                      <span className="progress-item-title" title={item.judul}>
                        {item.judul}
                      </span>
                      {item.status === 'selesai' ? (
                        <span className="progress-badge-closed">Ditutup</span>
                      ) : (
                        <span className="progress-item-pct">{percent}%</span>
                      )}
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${percent}%` }}></div>
                    </div>
                    <div className="progress-sub">
                      {formatRupiah(item.terkumpul)} terkumpul dari target{' '}
                      {formatRupiah(item.targetDonasi)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default DashboardCharts;