import React from 'react';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <span className="navbar-logo-icon">🏘️</span>
          <div className="navbar-brand-text">
            <h1>SIM RT/RW</h1>
            <span>Sistem Informasi Warga & Pengurus</span>
          </div>
        </div>

        {user && (
          <nav className="navbar-nav">
            <button
              className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard
            </button>
            <button
              className={`nav-link ${activeTab === 'surat' ? 'active' : ''}`}
              onClick={() => setActiveTab('surat')}
            >
              Surat Pengantar
            </button>
            <button
              className={`nav-link ${activeTab === 'kas' ? 'active' : ''}`}
              onClick={() => setActiveTab('kas')}
            >
              Kas & Iuran
            </button>
            <button
              className={`nav-link ${activeTab === 'galangdana' ? 'active' : ''}`}
              onClick={() => setActiveTab('galangdana')}
            >
              Galang Bantuan
            </button>
            <button
              className={`nav-link ${activeTab === 'ronda' ? 'active' : ''}`}
              onClick={() => setActiveTab('ronda')}
            >
              Jadwal Ronda
            </button>
            <button
              className={`nav-link ${activeTab === 'kegiatan' ? 'active' : ''}`}
              onClick={() => setActiveTab('kegiatan')}
            >
              Kegiatan
            </button>
            <button
              className={`nav-link ${activeTab === 'arisan' ? 'active' : ''}`}
              onClick={() => setActiveTab('arisan')}
            >
              Arisan
            </button>
            {user.role === 'admin' && (
              <button
                className={`nav-link ${activeTab === 'warga' ? 'active' : ''}`}
                onClick={() => setActiveTab('warga')}
              >
                Data Warga
              </button>
            )}
          </nav>
        )}

        <div className="navbar-user">
          {user ? (
            <div className="user-info-box">
              <div className="user-details">
                <span className="user-name">{user.nama}</span>
                <span className={`badge ${user.role === 'admin' ? 'badge-admin' : 'badge-warga'}`}>
                  {user.role === 'admin' ? 'Pengurus RT' : `Warga (${user.blokRumah})`}
                </span>
              </div>
              <button className="btn-logout" onClick={logout} title="Keluar">
                🚪 Logout
              </button>
            </div>
          ) : (
            <button className="btn-primary" onClick={() => setActiveTab('login')}>
              Masuk
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
