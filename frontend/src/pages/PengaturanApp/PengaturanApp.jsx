import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './PengaturanApp.css';

const ROLE_NAMES = {
  rw: '🏛️ RW',
  rt: '🛡️ RT',
  sekretaris: '📝 Sekretaris',
  warga: '👤 Warga',
};

const ALL_MENU_KEYS = [
  'dashboard', 'surat', 'kas', 'galangdana', 'ronda', 'kegiatan',
  'arisan', 'warga', 'pason', 'jekon', 'logaktivitas', 'persetujuan', 'wilayah', 'pengaturan', 'profil',
];

const DEFAULT_ROLE_MENUS = {
  rw: [
    'dashboard', 'surat', 'kas', 'galangdana', 'ronda', 'kegiatan',
    'arisan', 'warga', 'pason', 'jekon', 'logaktivitas', 'persetujuan', 'profil',
  ],
  rt: [
    'dashboard', 'surat', 'kas', 'galangdana', 'ronda', 'kegiatan',
    'arisan', 'warga', 'pason', 'jekon', 'logaktivitas', 'persetujuan', 'profil',
  ],
  sekretaris: [
    'dashboard', 'surat', 'kas', 'galangdana', 'ronda', 'kegiatan',
    'arisan', 'warga', 'pason', 'jekon', 'profil',
  ],
  warga: [
    'dashboard', 'surat', 'kas', 'galangdana', 'ronda', 'kegiatan',
    'arisan', 'warga', 'pason', 'jekon', 'profil',
  ],
};

const MENU_LABELS = {
  dashboard: '📊 Dashboard',
  surat: '📄 Surat Pengantar',
  kas: '💰 Kas & Iuran',
  galangdana: '🤝 Galang Bantuan',
  ronda: '🛡️ Jadwal Ronda',
  kegiatan: '📅 Kegiatan',
  arisan: '🎲 Arisan',
  warga: '👥 Data Warga',
  pason: '🛍️ Pasar Online (Pas-On)',
  jekon: '🛵 Ojek Online (Jek-On)',
  logaktivitas: '📋 Monitoring Log',
  persetujuan: '✅ Persetujuan Akun',
  wilayah: '🏛️ Kelola Desa, RW & RT',
  pengaturan: '🛠️ Pengaturan Aplikasi',
  profil: '⚙️ Pengaturan Profil',
};

// Halaman khusus pengurus: ubah judul aplikasi + otoritas menu per role
const PengaturanApp = () => {
  const { settings, refreshSettings } = useSettings();
  const { user } = useAuth();

  const [form, setForm] = useState({
    judulSingkat: settings.judulSingkat,
    judulPanjang: settings.judulPanjang,
    judulBrowser: settings.judulBrowser,
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  // Helper membaca konfigurasi otoritas yang tersimpan di localStorage
  const getStoredRoleMenus = () => {
    try {
      const raw = localStorage.getItem('simrt_role_permissions');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            rw: Array.isArray(parsed.rw) ? parsed.rw : DEFAULT_ROLE_MENUS.rw,
            rt: Array.isArray(parsed.rt) ? parsed.rt : DEFAULT_ROLE_MENUS.rt,
            sekretaris: Array.isArray(parsed.sekretaris) ? parsed.sekretaris : DEFAULT_ROLE_MENUS.sekretaris,
            warga: Array.isArray(parsed.warga) ? parsed.warga : DEFAULT_ROLE_MENUS.warga,
          };
        }
      }
    } catch (e) {
      console.warn('Gagal membaca simrt_role_permissions:', e);
    }
    return DEFAULT_ROLE_MENUS;
  };

  // ===== Otoritas menu per role (disimpan di database & localStorage) =====
  const [roleMenus, setRoleMenus] = useState(getStoredRoleMenus);
  const [menuKeys, setMenuKeys] = useState(ALL_MENU_KEYS);
  const [savingRole, setSavingRole] = useState(null);
  const [roleMsg, setRoleMsg] = useState({ type: '', text: '' });

  const fetchOtoritas = async () => {
    const localSaved = getStoredRoleMenus();
    setRoleMenus(localSaved);

    try {
      const res = await api.get('/roles');
      if (res.data && res.data.success) {
        const { data, menuKeys: keys, defaults } = res.data;
        const editable = {};
        ['rw', 'rt', 'sekretaris', 'warga'].forEach((r) => {
          if (data && Array.isArray(data[r])) {
            editable[r] = data[r];
          } else if (localSaved && Array.isArray(localSaved[r])) {
            editable[r] = localSaved[r];
          } else {
            editable[r] = (defaults && defaults[r]) || DEFAULT_ROLE_MENUS[r] || [];
          }
        });
        setRoleMenus(editable);
        localStorage.setItem('simrt_role_permissions', JSON.stringify(editable));
        if (keys && keys.length > 0) setMenuKeys(keys);
      }
    } catch (err) {
      // Backend offline — tetap gunakan data lokal yang sudah tersimpan
      setRoleMenus(localSaved);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') fetchOtoritas();
  }, [user]);

  const toggleMenu = (role, key) => {
    setRoleMenus((prev) => {
      const cur = prev[role] || [];
      const next = cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key];
      return { ...prev, [role]: next };
    });
    setRoleMsg({ type: '', text: '' });
  };

  const handleResetRoleDefault = (role) => {
    const updated = {
      ...roleMenus,
      [role]: [...(DEFAULT_ROLE_MENUS[role] || [])],
    };
    setRoleMenus(updated);
    localStorage.setItem('simrt_role_permissions', JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('simrt_role_permissions_updated', { detail: updated }));
    setRoleMsg({ type: 'success', text: `Otoritas ${ROLE_NAMES[role]} dikembalikan ke ceklis standar dan disimpan.` });
  };

  const handleCheckAllRole = (role) => {
    const available = menuKeys.filter((k) => k !== 'pengaturan' || role === 'rt');
    const updated = {
      ...roleMenus,
      [role]: available,
    };
    setRoleMenus(updated);
    localStorage.setItem('simrt_role_permissions', JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('simrt_role_permissions_updated', { detail: updated }));
  };

  const saveRoleMenus = async (role) => {
    try {
      setSavingRole(role);
      setRoleMsg({ type: '', text: '' });

      // 1. Simpan ke state dan localStorage segera
      const currentRoleMenus = { ...roleMenus };
      localStorage.setItem('simrt_role_permissions', JSON.stringify(currentRoleMenus));

      // Beritahu seluruh app (Sidebar / AuthContext) bahwa otoritas menu telah diperbarui
      window.dispatchEvent(new CustomEvent('simrt_role_permissions_updated', { detail: currentRoleMenus }));

      // 2. Kirim ke backend jika online
      try {
        await api.put(`/roles/${role}`, { menus: currentRoleMenus[role] || [] });
      } catch (backendErr) {
        console.warn('Simpan ke backend offline, data tersimpan di penyimpanan lokal:', backendErr);
      }

      setRoleMsg({
        type: 'success',
        text: `✅ Otoritas menu ${ROLE_NAMES[role]} berhasil disimpan dan langsung aktif!`,
      });
    } catch (err) {
      setRoleMsg({ type: 'error', text: 'Gagal menyimpan otoritas role: ' + (err.message || '') });
    } finally {
      setSavingRole(null);
    }
  };

  // Sinkronkan form dengan data terbaru dari server
  useEffect(() => {
    setForm({
      judulSingkat: settings.judulSingkat || '',
      judulPanjang: settings.judulPanjang || '',
      judulBrowser: settings.judulBrowser || '',
    });
  }, [settings]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMsg({ type: '', text: '' });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      const res = await api.put('/settings', form);
      if (res.data.success) {
        await refreshSettings();
        setMsg({ type: 'success', text: res.data.message || 'Pengaturan berhasil disimpan' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Gagal menyimpan pengaturan' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pengaturan-container">
      <div className="page-header">
        <div>
          <h2>🛠️ Pengaturan Aplikasi SIM RT/RW</h2>
          <p>Ubah judul aplikasi, nama wilayah, dan hak akses otorisasi menu per role.</p>
        </div>
      </div>

      {msg.text && (
        <div className={`pengaturan-alert ${msg.type === 'success' ? 'success' : 'error'}`}>
          {msg.text}
        </div>
      )}

      {/* Identitas Aplikasi */}
      <section className="pengaturan-card">
        <h3 className="pengaturan-card-title">🏷️ Identitas Aplikasi</h3>
        <form onSubmit={handleSave} className="pengaturan-form">
          <div className="form-group">
            <label htmlFor="judulSingkat">Judul Singkat Aplikasi *</label>
            <input
              id="judulSingkat"
              name="judulSingkat"
              type="text"
              required
              maxLength={50}
              value={form.judulSingkat}
              onChange={handleChange}
              placeholder="Contoh: SIM RT/RW"
            />
            <span className="pengaturan-hint">
              Ditampilkan di pojok kiri atas dan footer aplikasi.
            </span>
          </div>

          <div className="form-group">
            <label htmlFor="judulPanjang">Judul Lengkap / Slogan *</label>
            <input
              id="judulPanjang"
              name="judulPanjang"
              type="text"
              required
              maxLength={150}
              value={form.judulPanjang}
              onChange={handleChange}
              placeholder="Contoh: Sistem Pelayanan Mandiri Warga RT / RW"
            />
            <span className="pengaturan-hint">
              Ditampilkan di hero landing page dan subjudul form login/register.
            </span>
          </div>

          <div className="form-group">
            <label htmlFor="judulBrowser">Judul Tab Browser (HTML Title) *</label>
            <input
              id="judulBrowser"
              name="judulBrowser"
              type="text"
              required
              maxLength={80}
              value={form.judulBrowser}
              onChange={handleChange}
              placeholder="Contoh: SIM RT/RW - Portal Warga Mandiri"
            />
            <span className="pengaturan-hint">
              Teks yang muncul di tab browser saat aplikasi dibuka.
            </span>
          </div>

          <div className="pengaturan-preview">
            <span>Pratinjau header:</span>
            <div className="pengaturan-preview-bar">
              <span className="pengaturan-preview-logo">🏘️</span>
              <strong>{form.judulSingkat || '—'}</strong>
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Menyimpan...' : '💾 Simpan Pengaturan'}
          </button>
        </form>
      </section>

      {/* Otoritas Menu per Role (khusus Super Admin) */}
      {user?.role === 'admin' && (
        <section className="pengaturan-card otoritas-card">
          <h3 className="pengaturan-card-title">🔐 Otoritas Menu per Role</h3>
          <p className="otoritas-intro">
            Centang menu yang boleh diakses setiap role. Seluruh role sudah diberi <strong>ceklis standar lengkap</strong>.
            Role <strong>👑 Super Admin</strong> selalu memiliki akses ke semua menu.
          </p>

          {roleMsg.text && (
            <div className={`pengaturan-alert ${roleMsg.type === 'success' ? 'success' : 'error'}`}>
              {roleMsg.text}
            </div>
          )}

          <div className="otoritas-grid">
            {['rw', 'rt', 'sekretaris', 'warga'].map((role) => (
              <div key={role} className="otoritas-role-card">
                <div className="otoritas-role-header">
                  <strong>{ROLE_NAMES[role]}</strong>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => handleResetRoleDefault(role)}
                      title="Kembalikan semua menu standar terceklis"
                    >
                      🔄 Reset
                    </button>
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      disabled={savingRole === role}
                      onClick={() => saveRoleMenus(role)}
                    >
                      {savingRole === role ? 'Menyimpan...' : '💾 Simpan'}
                    </button>
                  </div>
                </div>
                <div className="otoritas-menu-list">
                  {menuKeys
                    .filter((k) => k !== 'admin')
                    .map((key) => (
                      <label key={key} className="otoritas-menu-item">
                        <input
                          type="checkbox"
                          checked={(roleMenus[role] || []).includes(key)}
                          onChange={() => toggleMenu(role, key)}
                        />
                        <span>{MENU_LABELS[key] || key}</span>
                      </label>
                    ))}
                </div>
              </div>
            ))}
          </div>

          <div className="otoritas-defaults-note">
            <strong>Otoritas Default:</strong> RW & RT memiliki akses pengawasan seluruh menu operasional lingkungan • Sekretaris mengurus surat, kas, arisan, gotong royong • Warga memiliki akses mandiri ke kas, kegiatan, arisan, ronda, dan pasar online.
          </div>
        </section>
      )}
    </div>
  );
};

export default PengaturanApp;
