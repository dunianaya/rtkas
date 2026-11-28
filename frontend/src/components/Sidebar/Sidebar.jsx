import React from 'react';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

// Key menu harus sama dengan MENU_KEYS di backend (RolePermission.js)
const MENU_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: '📊' },
  { key: 'surat', label: 'Surat Pengantar', icon: '📄' },
  { key: 'kas', label: 'Kas & Iuran', icon: '💰' },
  { key: 'galangdana', label: 'Galang Bantuan', icon: '🤝' },
  { key: 'ronda', label: 'Jadwal Ronda', icon: '🛡️' },
  { key: 'kegiatan', label: 'Kegiatan', icon: '📅' },
  { key: 'arisan', label: 'Arisan', icon: '🎲' },
  { key: 'warga', label: 'Data Warga', icon: '👥' },
  { key: 'pason', label: 'Pasar Online (Pas-On)', icon: '🛍️' },
  { key: 'jekon', label: 'Ojek Online (Jek-On)', icon: '🛵' },
  { key: 'logaktivitas', label: 'Monitoring Log', icon: '📋' },
  { key: 'persetujuan', label: 'Persetujuan Akun', icon: '✅' },
  { key: 'wilayah', label: 'Kelola Desa, RW & RT', icon: '🏛️' },
  { key: 'pengaturan', label: 'Pengaturan Aplikasi', icon: '🛠️' },
  { key: 'profil', label: 'Pengaturan Profil', icon: '⚙️' },
];

const Sidebar = ({ activeTab, setActiveTab, collapsed, onToggle }) => {
  const { user, logout, can } = useAuth();

  // Filter menu sesuai otoritas role (disimpan di database)
  const menuItems = MENU_ITEMS.filter((item) => can(item.key));

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Header: Tombol Hamburger */}
      <div className="sidebar-header">
        <button
          type="button"
          className="sidebar-toggle"
          onClick={onToggle}
          title={collapsed ? 'Buka Menu' : 'Tutup Menu'}
          aria-label="Buka atau tutup menu navigasi"
        >
          ☰
        </button>
      </div>

      {/* Daftar Menu */}
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const isFamilyView = item.key === 'warga' && user?.role === 'warga';
          const label = isFamilyView ? 'Data Keluarga (KK)' : item.label;
          const icon = isFamilyView ? '👨‍👩‍👧' : item.icon;

          return (
            <button
              key={item.key}
              type="button"
              className={`sidebar-link ${activeTab === item.key ? 'active' : ''}`}
              onClick={() => setActiveTab(item.key)}
              title={label}
            >
              <span className="sidebar-icon">{icon}</span>
              <span className="sidebar-label">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer: Logout */}
      <div className="sidebar-footer">
        <button type="button" className="sidebar-logout" onClick={logout} title="Keluar">
          <span className="sidebar-icon">🚪</span>
          <span className="sidebar-label">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
