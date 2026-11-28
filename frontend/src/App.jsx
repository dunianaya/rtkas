import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { ViewProvider, useView } from './context/ViewContext';
import Sidebar from './components/Sidebar/Sidebar';
import TopHeader from './components/TopHeader/TopHeader';
import EmergencyAlert from './components/EmergencyAlert/EmergencyAlert';
import LandingPage from './pages/LandingPage/LandingPage';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Dashboard from './pages/Dashboard/Dashboard';
import SuratList from './pages/Surat/SuratList';
import KasList from './pages/Kas/KasList';
import WargaList from './pages/Warga/WargaList';
import GalangDanaList from './pages/GalangDana/GalangDanaList';
import RondaList from './pages/Ronda/RondaList';
import KegiatanList from './pages/Kegiatan/KegiatanList';
import ArisanList from './pages/Arisan/ArisanList';
import ProfilSaya from './pages/Profil/ProfilSaya';
import PengaturanApp from './pages/PengaturanApp/PengaturanApp';
import PersetujuanAkun from './pages/Persetujuan/PersetujuanAkun';
import PasarOnline from './pages/PasarOnline/PasarOnline';
import JekOnline from './pages/JekOnline/JekOnline';
import LogAktivitas from './pages/LogAktivitas/LogAktivitas';
import WilayahList from './pages/Wilayah/WilayahList';
import { getActiveWilayah } from './utils/wilayahHelper';

console.log("Aku ganteng banget ga?");

// Error Boundary untuk mencegah layar blank putih jika terjadi error di salah satu tab
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Unhandled error di halaman:', error, errorInfo);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.activeTab !== this.props.activeTab && this.state.hasError) {
      this.setState({ hasError: false, error: null });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '32px', textAlign: 'center', background: '#fff', borderRadius: '12px', border: '1px solid #fed7aa', margin: '20px 0', boxShadow: '0 4px 14px rgba(0,0,0,0.06)' }}>
          <h3 style={{ color: '#c2410c', marginBottom: '8px' }}>⚠️ Terjadi Kendala Saat Menampilkan Halaman</h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '16px' }}>
            Halaman sedang diperbarui. Klik tombol di bawah untuk memuat ulang data halaman.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => this.setState({ hasError: false, error: null })}
            style={{ padding: '8px 18px', fontWeight: 'bold' }}
          >
            🔄 Muat Ulang Halaman
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const MainLayout = () => {
  const { user, loading, can } = useAuth();
  const { isClassic } = useView();
  const [activeTab, setActiveTab] = useState('dashboard');
  // Halaman publik saat belum login: 'landing' | 'login' | 'register'
  const [publicView, setPublicView] = useState('landing');
  // Sidebar kiri solid (default: COLLAPSED / icon rail; mode Classic: terbuka agar label teks terbaca)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(!isClassic);

  // Pastikan URL memiliki parameter default ?desa=2 jika kosong
  useEffect(() => {
    getActiveWilayah();
  }, []);

  // Saat berganti ke mode Classic, buka sidebar (label teks lebih ramah lansia)
  useEffect(() => {
    if (isClassic) setSidebarCollapsed(false);
  }, [isClassic]);

  // Pilih tab; di layar kecil tutup drawer agar tidak menutupi konten
  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    if (window.innerWidth <= 900) {
      setSidebarCollapsed(true);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <h3>Memuat Sistem Informasi RT...</h3>
      </div>
    );
  }

  // ================= ZONA PUBLIK (BELUM LOGIN) =================
  if (!user) {
    if (publicView === 'login') {
      return (
        <Login
          onSuccess={() => {
            setActiveTab('dashboard');
            setPublicView('landing');
          }}
          onGoToRegister={() => setPublicView('register')}
        />
      );
    }

    if (publicView === 'register') {
      return (
        <Register
          onSwitchToLogin={() => setPublicView('login')}
          onRegisterSuccess={() => setPublicView('login')}
        />
      );
    }

    // Default: Landing Page / Profil RT untuk pengunjung yang belum login
    return (
      <LandingPage
        onGoToLogin={() => setPublicView('login')}
        onGoToRegister={() => setPublicView('register')}
      />
    );
  }

  // ================= ZONA TERAUTENTIKASI =================
  return (
    <div className={`app-shell ${isClassic ? 'view-classic' : 'view-normal'}`}>
      {/* Top menu putih: brand + nama user + mode */}
      <TopHeader onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)} />

      <div className="app-body">
        {/* Sidebar kiri solid putih (bukan floating) */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={handleSelectTab}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((prev) => !prev)}
        />

        <div className={`app-content ${sidebarCollapsed ? 'collapsed' : ''}`}>
          {/* Banner darurat mengambang real-time untuk Socket.io broadcast */}
          <EmergencyAlert />

          {/* Konten Halaman */}
          <main className="main-content">
            <ErrorBoundary activeTab={activeTab}>
              {activeTab === 'dashboard' && <Dashboard setActiveTab={handleSelectTab} />}
              {activeTab === 'surat' && <SuratList />}
              {activeTab === 'kas' && <KasList />}
              {activeTab === 'galangdana' && <GalangDanaList />}
              {activeTab === 'ronda' && <RondaList />}
              {activeTab === 'kegiatan' && <KegiatanList />}
              {activeTab === 'arisan' && <ArisanList />}
              {activeTab === 'warga' && can('warga') && <WargaList />}
              {activeTab === 'pason' && <PasarOnline />}
              {activeTab === 'jekon' && <JekOnline />}
              {activeTab === 'logaktivitas' && can('logaktivitas') && <LogAktivitas />}
              {activeTab === 'persetujuan' && can('persetujuan') && <PersetujuanAkun />}
              {activeTab === 'wilayah' && user.role === 'admin' && <WilayahList />}
              {activeTab === 'pengaturan' && user.role === 'admin' && <PengaturanApp />}
              {activeTab === 'profil' && <ProfilSaya />}
            </ErrorBoundary>
          </main>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <SettingsProvider>
      <ViewProvider>
        <AuthProvider>
          <MainLayout />
        </AuthProvider>
      </ViewProvider>
    </SettingsProvider>
  );
}

export default App;
