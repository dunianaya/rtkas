import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { getActiveWilayah } from '../../utils/wilayahHelper';
import './Login.css';

const Login = ({ onSuccess, onGoToRegister }) => {
  const { login } = useAuth();
  const { settings } = useSettings();
  const activeWilayah = getActiveWilayah();
  const [nik, setNik] = useState('3171010102920002'); // Default: Warga Ahmad Fauzi
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeRole, setActiveRole] = useState('warga'); // State untuk memindahkan warna aktif Teal

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(nik, password);
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login gagal');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (role) => {
    setActiveRole(role);
    if (role === 'admin') {
      setNik('3171010101900001'); // Super Admin
      setPassword('password123');
    } else if (role === 'rw') {
      setNik('3171010101700000'); // Ketua RW
      setPassword('password123');
    } else if (role === 'rt') {
      setNik('3171010101770004'); // Pengurus RT
      setPassword('password123');
    } else if (role === 'sekretaris') {
      setNik('3171010101880005'); // Sekretaris RT
      setPassword('password123');
    } else {
      setNik('3171010102920002'); // Warga Ahmad Fauzi
      setPassword('password123');
    }
  };

  const getLoginSubtitle = () => {
    return `Sistem Pelayanan Mandiri RT ${activeWilayah.rt} / RW ${activeWilayah.rw} — ${activeWilayah.desa.namaDesa}`;
  };

  const getLoginTitle = () => {
    if (settings.judulSingkat && !settings.judulSingkat.includes('001/010')) {
      return settings.judulSingkat;
    }
    return `SIM-RT ${activeWilayah.rt}/${activeWilayah.rw}`;
  };

  return (
    <div className="login-card-wrapper">
      <div className="login-card">
        <div className="login-header">
          <span className="login-badge-icon">🏘️</span>
          <h2>Masuk ke {getLoginTitle()}</h2>
          <p>{getLoginSubtitle()}</p>
        </div>

        {error && <div className="login-error-alert">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="nik">Nomor Induk Kependudukan (NIK)</label>
            <input
              id="nik"
              type="text"
              required
              maxLength={50}
              value={nik}
              onChange={(e) => {
                setNik(e.target.value);
                setActiveRole(null);
              }}
              placeholder="Contoh: 3171010101900001 atau RT001_..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Kata Sandi</label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setActiveRole(null);
              }}
              placeholder="Masukkan password"
            />
          </div>

          <button type="submit" className="btn-primary btn-block" disabled={loading}>
            {loading ? 'Memproses...' : 'Masuk Sekarang'}
          </button>
        </form>

        <div className="quick-login-box">
          <span className="quick-title">Coba Akun Demo Cepat:</span>
          <div className="quick-buttons">
            <button
              type="button"
              className={`btn-quick-role ${activeRole === 'admin' ? 'active' : ''}`}
              onClick={() => handleQuickLogin('admin')}
            >
              👑 Super Admin
            </button>
            <button
              type="button"
              className={`btn-quick-role ${activeRole === 'rw' ? 'active' : ''}`}
              onClick={() => handleQuickLogin('rw')}
            >
              🏛️ RW
            </button>
            <button
              type="button"
              className={`btn-quick-role ${activeRole === 'rt' ? 'active' : ''}`}
              onClick={() => handleQuickLogin('rt')}
            >
              🛡️ RT
            </button>
            <button
              type="button"
              className={`btn-quick-role ${activeRole === 'sekretaris' ? 'active' : ''}`}
              onClick={() => handleQuickLogin('sekretaris')}
            >
              📝 Sekretaris
            </button>
            <button
              type="button"
              className={`btn-quick-role ${activeRole === 'warga' ? 'active' : ''}`}
              onClick={() => handleQuickLogin('warga')}
            >
              👤 Warga
            </button>
          </div>
        </div>

        <div className="login-footer">
          <span>Belum punya akun terdaftar?</span>
          <button type="button" className="btn-link" onClick={onGoToRegister}>
            Daftar Akun Baru
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
