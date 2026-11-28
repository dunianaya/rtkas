import React, { createContext, useContext, useState, useEffect } from 'react';

// Mode tampilan aplikasi:
// - 'normal' : tampilan lengkap (grafik, ringkasan visual, dsb) — default
// - 'classic': mode minimalist untuk lansia — tanpa grafik, font & tombol besar,
//              desain flat. Fungsi tetap sama persis, hanya tampilan yang disederhanakan.
const ViewContext = createContext();

export const ViewProvider = ({ children }) => {
  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem('simrt_view_mode') === 'classic' ? 'classic' : 'normal';
  });

  useEffect(() => {
    localStorage.setItem('simrt_view_mode', viewMode);
  }, [viewMode]);

  const toggleViewMode = () => {
    setViewMode((prev) => (prev === 'normal' ? 'classic' : 'normal'));
  };

  return (
    <ViewContext.Provider
      value={{ viewMode, setViewMode, toggleViewMode, isClassic: viewMode === 'classic' }}
    >
      {children}
    </ViewContext.Provider>
  );
};

export const useView = () => useContext(ViewContext);
