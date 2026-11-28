import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { getActiveWilayah, findDesa } from '../../utils/wilayahHelper';
import './LandingPage.css';

const LandingPage = ({ onGoToLogin, onGoToRegister }) => {
  const { settings } = useSettings();
  const [summary, setSummary] = useState({
    saldoKas: 0,
    kegiatanAktif: 0,
    galangDanaAktif: 0,
  });

  // Ambil parameter wilayah aktif (default otomatis ?desa=2 jika tanpa parameter)
  const initialWilayah = getActiveWilayah();
  const [activeWilayah, setActiveWilayah] = useState(initialWilayah);
  const [desaInfo, setDesaInfo] = useState(initialWilayah.desa);

  const qDesa = activeWilayah.desaId;
  const qRt = activeWilayah.rt;
  const qRw = activeWilayah.rw;

  // Dengarkan perubahan URL / popstate
  useEffect(() => {
    const syncFromUrl = () => {
      const current = getActiveWilayah();
      setActiveWilayah(current);
      setDesaInfo(current.desa);
    };

    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  // Sinkronkan data desa terbaru dari API jika server tersedia
  useEffect(() => {
    const fetchDesaData = async () => {
      try {
        const res = await api.get(`/desa/${qDesa}`);
        if (res.data && res.data.data) {
          setDesaInfo(res.data.data);
        }
      } catch (err) {
        // Fallback ke cache atau default desa yang sudah sesuai
        setDesaInfo(findDesa(qDesa));
      }
    };
    fetchDesaData();
  }, [qDesa]);

  useEffect(() => {
    const fetchPublicStats = async () => {
      try {
        const [kasRes, kegRes, galRes] = await Promise.allSettled([
          api.get('/kas'),
          api.get('/kegiatan'),
          api.get('/galang-dana'),
        ]);

        const saldo = kasRes.status === 'fulfilled' ? kasRes.value.data?.summary?.saldoAkhir || 0 : 0;
        const kegCount = kegRes.status === 'fulfilled' ? kegRes.value.data?.count || 0 : 0;
        const galCount = galRes.status === 'fulfilled' ? galRes.value.data?.count || 0 : 0;

        setSummary({ saldoKas: saldo, kegiatanAktif: kegCount, galangDanaAktif: galCount });
      } catch (e) {
        // Fallback gracefully
      }
    };

    fetchPublicStats();
  }, []);

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-badge">
            <span className="live-dot"></span> Sistem Pelayanan Mandiri RT {qRt} / RW {qRw} — {desaInfo.namaDesa}
          </div>
          <h1 className="hero-title">
            Wujudkan Lingkungan Rukun, <span className="highlight-text">Aman, & Transparan</span>
          </h1>
          <p className="hero-subtitle">
            Platform digital terintegrasi warga ({settings.judulSingkat || 'SIM RT/RW'}): Layanan Surat Pengantar Digital (PDF),
            Panic Button Real-time dengan Bot WhatsApp, Transparansi Kas, Jadwal Ronda, dan Gotong Royong Sosial.
          </p>

          <div className="hero-cta-group">
            <button className="btn-hero-primary" onClick={onGoToRegister}>
              📝 Daftar Akun Warga Baru
            </button>
            <button className="btn-hero-secondary" onClick={onGoToLogin}>
              🔑 Masuk ke Portal
            </button>
          </div>

          {/* Quick Metrics Bar */}
          <div className="hero-metrics-bar">
            <div className="metric-item">
              <span className="metric-val">{formatRupiah(summary.saldoKas)}</span>
              <span className="metric-lbl">Saldo Kas Transparan</span>
            </div>
            <div className="metric-divider"></div>
            <div className="metric-item">
              <span className="metric-val">{summary.kegiatanAktif} Agenda</span>
              <span className="metric-lbl">Kegiatan Warga Terjadwal</span>
            </div>
            <div className="metric-divider"></div>
            <div className="metric-item">
              <span className="metric-val">{summary.galangDanaAktif} Program</span>
              <span className="metric-lbl">Bantuan Sosial Aktif</span>
            </div>
            <div className="metric-divider"></div>
            <div className="metric-item">
              <span className="metric-val">24 Jam</span>
              <span className="metric-lbl">Siaga Panic Button</span>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="features-section">
        <div className="section-header-center">
          <span className="section-tag">FITUR UNGGULAN KAMI</span>
          <h2>Ekosistem Digital Lengkap untuk Warga</h2>
          <p>Semua kebutuhan administrasi, sosial, dan keamanan lingkungan ada dalam satu genggaman.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon icon-danger">🚨</div>
            <h3>Panic Button & WA Blaster</h3>
            <p>
              Tekan satu tombol saat darurat (kebakaran, medis, kriminal). Sinyal real-time via Socket.io
              langsung menyalakan sirine dashboard pengurus dan mem-blast WhatsApp ke tim keamanan.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon icon-primary">📄</div>
            <h3>Surat Pengantar RT Otomatis (PDF)</h3>
            <p>
              Pengajuan surat pengantar KTP, nikah, dan domisili tanpa perlu antre ke rumah ketua RT.
              Dokumen PDF resmi berstempel dan bertanda tangan otomatis terbit saat disetujui.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon icon-success">💰</div>
            <h3>Transparansi Kas & Iuran</h3>
            <p>
              Setiap rupiah uang kas masuk dan pengeluaran dicatat secara terbuka. Warga dapat mengecek
              status pembayaran iuran bulanan dan saldo kas lingkungan kapan saja.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon icon-warm">🤝</div>
            <h3>Galang Bantuan untuk Warga</h3>
            <p>
              Program solidaritas dan crowdfunding sosial warga untuk membantu tetangga yang sakit,
              tertimpa musibah duka, atau santunan berkala untuk anak yatim piatu.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon icon-dark">🛡️</div>
            <h3>Jadwal Ronda & Siskamling</h3>
            <p>
              Pengorganisasian regu ronda malam per hari (Senin - Minggu). Memastikan pos ronda terisi
              dan keamanan lingkungan gang tetap terpantau optimal.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon icon-purple">🎲</div>
            <h3>Kelola Arisan RT Guyub</h3>
            <p>
              Manajemen arisan kelompok warga (PKK & Bapak-Bapak) dengan sistem kocok acak yang adil,
              transparan, dan pencatatan riwayat pemenang otomatis.
            </p>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="steps-section">
        <div className="section-header-center">
          <span className="section-tag">CARA MUDAH BERGABUNG</span>
          <h2>Mulai Gunakan SIM-RT dalam 3 Langkah</h2>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">1</div>
            <h4>Daftar Akun</h4>
            <p>Masukkan NIK, nomor WhatsApp, dan nomor rumah/blok Anda untuk verifikasi identitas warga.</p>
          </div>

          <div className="step-card">
            <div className="step-number">2</div>
            <h4>Akses Layanan Mandiri</h4>
            <p>Cetak surat keterangan resmi, cek laporan kas lingkungan, dan ikut kegiatan warga.</p>
          </div>

          <div className="step-card">
            <div className="step-number">3</div>
            <h4>Aman & Terkoneksi</h4>
            <p>Gunakan tombol bantuan darurat saat mendesak dan jaga lingkungan bersama-sama.</p>
          </div>
        </div>
      </section>

      {/* Call To Action Banner */}
      <section className="cta-banner">
        <div className="cta-card">
          <h2>Sudah Menjadi Warga RT {qRt} / RW {qRw}?</h2>
          <p>Daftarkan diri Anda sekarang untuk kemudahan administrasi dan keamanan lingkungan di {desaInfo.namaDesa}.</p>
          <div className="cta-buttons">
            <button className="btn-hero-primary" onClick={onGoToRegister}>
              Daftar Sekarang — Gratis
            </button>
            <button className="btn-secondary" onClick={onGoToLogin}>
              Sudah Punya Akun? Masuk
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="footer-logo">🏘️ {settings.judulSingkat && !settings.judulSingkat.includes('001/010') ? settings.judulSingkat : `SIM-RT ${qRt}/${qRw}`}</span>
            <p>{desaInfo.namaDesa}, {desaInfo.kecamatan}</p>
          </div>
          <div className="footer-info">
            <p>Sekretariat: {desaInfo.alamatSekretariat || `Balai Pertemuan Warga RW ${qRw}`}</p>
            <p>Pos Keamanan: {desaInfo.posKeamanan || 'Siaga 24 Jam'}</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {settings.judulSingkat && !settings.judulSingkat.includes('001/010') ? settings.judulSingkat : `SIM-RT ${qRt}/${qRw}`}. Dibangun untuk kenyamanan dan kerukunan warga RT {qRt} / RW {qRw} — {desaInfo.namaDesa}.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
