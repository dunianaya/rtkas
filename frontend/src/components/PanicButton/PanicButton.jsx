import React, { useState, useEffect } from 'react';
import { socket } from '../../services/socket';
import { useAuth } from '../../context/AuthContext';
import './PanicButton.css';

const SOS_CATEGORIES = [
  {
    key: 'maling',
    label: 'Maling / Kejahatan',
    icon: '🚨',
    sub: 'Pencurian & Tindak Pidana',
    btnClass: 'sos-btn-maling',
    ringColor: '#ef4444',
  },
  {
    key: 'ambulance',
    label: 'Ambulance / Medis',
    icon: '🚑',
    sub: 'Kondisi Kritis & Pasien',
    btnClass: 'sos-btn-ambulance',
    ringColor: '#3b82f6',
  },
  {
    key: 'kebakaran',
    label: 'Bahaya Kebakaran',
    icon: '🚒',
    sub: 'Api, Gas & Korsleting',
    btnClass: 'sos-btn-kebakaran',
    ringColor: '#f97316',
  },
  {
    key: 'lainnya',
    label: 'Darurat Lainnya',
    icon: '⚠️',
    sub: 'Bencana & Gangguan Lingkungan',
    btnClass: 'sos-btn-lainnya',
    ringColor: '#a855f7',
  },
];

const PanicButton = () => {
  const { user } = useAuth();
  const [status, setStatus] = useState('idle'); // 'idle' | 'sending' | 'triggered' | 'error'
  const [activeCategory, setActiveCategory] = useState(null);
  const [countdown, setCountdown] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');

  const handleTriggerSOS = (cat) => {
    if (status === 'sending' || status === 'triggered') return;

    const confirmTrigger = window.confirm(
      `⚠️ PERINGATAN DARURAT: [${cat.label.toUpperCase()}]!\n\nApakah Anda benar-benar dalam keadaan bahaya/darurat?\nTombol ini akan langsung membunyikan alarm ke seluruh Pengurus RT/RW dan memicu bot WhatsApp darurat.`
    );

    if (!confirmTrigger) return;

    setStatus('sending');
    setActiveCategory(cat);

    const sendPayload = (coordinates = null) => {
      const payload = {
        userId: user?._id || user?.id || 'unknown',
        nama: user?.nama || 'Warga Anonim',
        blokRumah: user?.blokRumah || 'Blok Rumah Belum Diset',
        rt: user?.rt || '001',
        rw: user?.rw || '010',
        noHp: user?.noHp || '-',
        kategori: cat.key,
        coordinates,
        keterangan: `Panggilan Darurat ${cat.label} dari Aplikasi Warga`,
      };

      socket.emit('trigger_panic', payload, (res) => {
        if (res && res.success) {
          setStatus('triggered');
          setCountdown(45); // Cooldown 45 detik
        } else {
          setStatus('error');
          setErrorMessage(res?.message || 'Gagal mengirim sinyal darurat');
        }
      });
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          sendPayload({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        () => {
          sendPayload(null);
        },
        { timeout: 5000 }
      );
    } else {
      sendPayload(null);
    }
  };

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    } else if (countdown === 0 && status === 'triggered') {
      setStatus('idle');
      setActiveCategory(null);
    }
    return () => clearTimeout(timer);
  }, [countdown, status]);

  return (
    <div className="panic-card">
      <div className="panic-header">
        <h3 className="panic-title">🚨 Bantuan Darurat Lingkungan (SOS)</h3>
        <p className="panic-desc">
          Tekan tombol kategori darurat di bawah ini untuk menyiarkan alarm real-time ke dashboard Pengurus RT/RW dan WhatsApp massal.
        </p>
      </div>

      {/* Grid 4 Tombol SOS Interaktif dengan Animasi Pulse Ring */}
      <div className="sos-buttons-grid">
        {SOS_CATEGORIES.map((cat) => {
          const isCurrentActive = status === 'triggered' && activeCategory?.key === cat.key;
          const isCurrentSending = status === 'sending' && activeCategory?.key === cat.key;

          return (
            <button
              key={cat.key}
              type="button"
              className={`sos-category-button ${cat.btnClass} ${isCurrentActive ? 'triggered' : ''}`}
              onClick={() => handleTriggerSOS(cat)}
              disabled={status === 'sending' || status === 'triggered'}
              aria-label={`Tombol Darurat ${cat.label}`}
              title={`Tekan untuk darurat ${cat.label}`}
            >
              {/* Pulse Ring Berdenyut Animatif */}
              <div
                className="sos-pulse-ring"
                style={{ color: cat.ringColor }}
              />

              <span className="sos-btn-icon">{cat.icon}</span>
              <span className="sos-btn-label">
                {isCurrentSending
                  ? 'MENYIARKAN...'
                  : isCurrentActive
                  ? 'ALARM AKTIF!'
                  : cat.label}
              </span>
              <span className="sos-btn-sub">{cat.sub}</span>
            </button>
          );
        })}
      </div>

      {/* Banner Status Berhasil Terkirim */}
      {status === 'triggered' && activeCategory && (
        <div className="panic-status-banner banner-success">
          <h4>✅ Sinyal Darurat [{activeCategory.label.toUpperCase()}] Berhasil Disebarkan!</h4>
          <p>
            Pengurus RT, RW, dan Petugas Keamanan telah diberi notifikasi alarm real-time serta pesan darurat WhatsApp.
          </p>
          <span className="countdown-tag">Reset otomatis dalam {countdown} detik</span>
        </div>
      )}

      {/* Banner Error */}
      {status === 'error' && (
        <div className="panic-status-banner banner-error">
          <h4>❌ Gagal Menyebarkan Sinyal Darurat</h4>
          <p>{errorMessage}</p>
          <button
            className="btn-secondary"
            style={{ marginTop: '8px' }}
            onClick={() => {
              setStatus('idle');
              setActiveCategory(null);
            }}
          >
            Reset Tombol
          </button>
        </div>
      )}
    </div>
  );
};

export default PanicButton;
