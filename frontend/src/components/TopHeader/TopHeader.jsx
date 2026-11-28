import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useView } from '../../context/ViewContext';
import { getActiveWilayah } from '../../utils/wilayahHelper';
import './TopHeader.css';

// Top menu: Hamburger button + logo + nama aplikasi, nama user, mode, dan toggle tampilan
const TopHeader = ({ onToggleSidebar }) => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { viewMode, toggleViewMode } = useView();
  const activeWilayah = getActiveWilayah();

  const getRoleLabel = () => {
    switch (user?.role) {
      case 'admin':
        return '👑 Super Admin';
      case 'rw':
        return `🏛️ Ketua RW ${user?.rw || activeWilayah.rw}`;
      case 'rt':
        return `🛡️ RT ${user?.rt || activeWilayah.rt}`;
      case 'sekretaris':
        return `📝 Sekretaris RT ${user?.rt || activeWilayah.rt}`;
      default:
        return `🏠 Warga RT ${user?.rt || activeWilayah.rt}`;
    }
  };

  const displayRt = user?.rt || activeWilayah.rt || '001';
  const displayRw = user?.rw || activeWilayah.rw || '010';

  return (
    <header className="top-header">
      {/* Brand: Tombol menu (mobile/desktop) + logo + nama aplikasi (SIM RT/RW) */}
      <div className="top-header-brand">
        <button
          type="button"
          className="top-header-hamburger-btn"
          onClick={onToggleSidebar}
          title="Buka / Tutup Menu Navigasi"
          aria-label="Buka Menu"
        >
          ☰
        </button>
        <span className="top-header-logo">🏘️</span>
        <div className="top-header-brand-text">
          <strong className="top-header-title">{settings.judulSingkat || 'SIM RT/RW'}</strong>
          <div className="top-header-rt-sub" style={{ display: 'none' }}>
            <span>📍</span>
            <span>RT {displayRt} / RW {displayRw}</span>
            <span style={{ color: '#0d9488', fontWeight: '700', fontSize: '11px' }}>• {activeWilayah.desa.namaDesa}</span>
          </div>
        </div>
      </div>

      {/* Kanan: toggle tampilan + nama user + mode */}
      <div className="top-header-right">
        {/* Toggle mode tampilan */}
        <button
          type="button"
          className="top-header-view-toggle"
          onClick={toggleViewMode}
          title={
            viewMode === 'normal'
              ? 'Ganti ke Mode Klasik (tampilan sederhana, huruf besar)'
              : 'Ganti ke Mode Normal (tampilan lengkap)'
          }
        >
          {viewMode === 'normal' ? '🧓 Mode Klasik' : '✨ Mode Normal'}
        </button>

        <span className="top-header-user" title={`Nama: ${user?.nama}`}>
          {user?.nama}
        </span>

        <span className="top-header-mode">
          {getRoleLabel()}
        </span>
      </div>
    </header>
  );
};

export default TopHeader;
