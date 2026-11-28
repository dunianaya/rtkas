import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

// Default judul — dipakai sampai data dari server berhasil dimuat
const DEFAULT_SETTINGS = {
  judulSingkat: 'SIM RT/RW',
  judulPanjang: 'Sistem Pelayanan Mandiri Warga RT / RW',
  judulBrowser: 'SIM RT/RW - Sistem Pelayanan Mandiri Warga',
};

const SettingsContext = createContext({
  settings: DEFAULT_SETTINGS,
  refreshSettings: async () => {},
});

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  // Ambil judul aplikasi dari database (dipanggil saat load & setelah admin menyimpan)
  const refreshSettings = useCallback(async () => {
    try {
      const res = await api.get('/settings');
      if (res.data?.success && res.data.data) {
        setSettings({ ...DEFAULT_SETTINGS, ...res.data.data });
      }
    } catch (error) {
      // Jika API belum tersedia, tetap pakai default
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  // Tab browser otomatis mengikuti pengaturan admin
  useEffect(() => {
    if (settings.judulBrowser) {
      document.title = settings.judulBrowser;
    }
  }, [settings.judulBrowser]);

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
