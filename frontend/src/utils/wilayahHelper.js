// Helper terpusat untuk multi-wilayah Desa, RW, dan RT

export const DEFAULT_DESAS = [
  {
    id: 1,
    kodeDesa: '1',
    namaDesa: 'Kelurahan Maju Jaya',
    kecamatan: 'Kecamatan Sejahtera',
    kabupaten: 'Kota Administrasi Jakarta Selatan',
    provinsi: 'DKI Jakarta',
    alamatSekretariat: 'Balai Pertemuan Warga RW 010',
    posKeamanan: '0812-3456-7890 (Siaga 24 Jam)',
    daftarRw: ['010', '011', '012'],
    daftarRt: {
      '010': ['001', '002', '003', '004', '005', '006'],
      '011': ['001', '002', '003'],
      '012': ['001', '002'],
    },
    isDefault: false,
  },
  {
    id: 2,
    kodeDesa: '2',
    namaDesa: 'Desa Sukamaju',
    kecamatan: 'Kecamatan Cikarang Sejahtera',
    kabupaten: 'Kabupaten Bekasi',
    provinsi: 'Jawa Barat',
    alamatSekretariat: 'Balai Kantor Desa Sukamaju',
    posKeamanan: '0813-9988-7766 (Siaga 24 Jam)',
    daftarRw: ['010', '011', '012'],
    daftarRt: {
      '010': ['001', '002', '003', '004'],
      '011': ['001', '002'],
      '012': ['001'],
    },
    isDefault: true,
  },
];

// Ambil semua desa dari localStorage (jika sudah di-edit Super Admin) atau fallback
export const getAllDesas = () => {
  try {
    const cached = localStorage.getItem('simrt_desas_cache');
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Gagal membaca cache desas:', e);
  }
  return DEFAULT_DESAS;
};

// Cari desa berdasarkan query ID atau Kode
export const findDesa = (query) => {
  const list = getAllDesas();
  if (!query) {
    // Default desa: cari yang isDefault atau Desa dengan id: 2
    return list.find((d) => d.id === 2 || d.kodeDesa === '2') || list.find((d) => d.isDefault) || list[0];
  }
  const qStr = String(query).trim();
  const found = list.find(
    (d) =>
      String(d.id) === qStr ||
      String(d.kodeDesa) === qStr ||
      (qStr === '5' && (d.id === 2 || d.id === 5 || d.kodeDesa === '5'))
  );
  if (found) return found;

  // Jika tidak ditemukan dan query adalah 2, fallback ke Desa Sukamaju
  if (qStr === '2') {
    return DEFAULT_DESAS[1];
  }
  return list[0] || DEFAULT_DESAS[0];
};

// Ambil parameter aktif dari URL dan sinkronkan default ?desa=2 jika kosong
export const getActiveWilayah = () => {
  if (typeof window === 'undefined') {
    return { desa: DEFAULT_DESAS[1], rt: '001', rw: '010', hasCustomUrl: false };
  }

  const params = new URLSearchParams(window.location.search);
  const rawDesa = params.get('desa') || params.get('DESA');
  const hasDesaParam = Boolean(rawDesa);

  // Jika tidak ada parameter desa di URL, default ke '2'
  const targetDesaId = rawDesa || '2';
  const desa = findDesa(targetDesaId);

  // Ambil RW dan RT
  const rawRw = params.get('rw') || params.get('RW');
  const defaultRw = Array.isArray(desa.daftarRw) && desa.daftarRw.length > 0 ? desa.daftarRw[0] : '010';
  const cleanRw = rawRw ? rawRw.replace(/\D/g, '').padStart(3, '0') : defaultRw;

  const rawRt = params.get('rt') || params.get('RT');
  let defaultRt = '001';
  if (desa.daftarRt && desa.daftarRt[cleanRw] && desa.daftarRt[cleanRw].length > 0) {
    defaultRt = desa.daftarRt[cleanRw][0];
  }
  const cleanRt = rawRt ? rawRt.replace(/\D/g, '').padStart(3, '0') : defaultRt;

  // Jika URL tidak memiliki parameter sama sekali, set default URL ke ?desa=2
  if (!hasDesaParam && window.history && window.history.replaceState) {
    const newSearch = new URLSearchParams(window.location.search);
    newSearch.set('desa', '2');
    const newUrl = `${window.location.pathname}?${newSearch.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }

  return {
    desa,
    desaId: desa.id,
    rt: cleanRt,
    rw: cleanRw,
    hasCustomUrl: hasDesaParam,
  };
};

