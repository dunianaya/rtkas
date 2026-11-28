import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { DEFAULT_DESAS, getAllDesas } from '../../utils/wilayahHelper';
import './WilayahList.css';

const DEFAULT_DESAS_LOCAL = DEFAULT_DESAS;

const WilayahList = () => {
  const [desas, setDesas] = useState(getAllDesas);
  const [loading, setLoading] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState('desa'); // 'desa' | 'rw' | 'rt' | 'links'
  const [notification, setNotification] = useState('');
  const [copySuccess, setCopySuccess] = useState('');

  // Modals
  const [showDesaModal, setShowDesaModal] = useState(false);
  const [editingDesa, setEditingDesa] = useState(null);

  const [showRwModal, setShowRwModal] = useState(false);
  const [selectedDesaForRw, setSelectedDesaForRw] = useState('');
  const [newRwNumber, setNewRwNumber] = useState('');
  const [editingRw, setEditingRw] = useState(null); // { oldRw, desaId }

  const [showRtModal, setShowRtModal] = useState(false);
  const [selectedDesaForRt, setSelectedDesaForRt] = useState('');
  const [selectedRwForRt, setSelectedRwForRt] = useState('');
  const [newRtNumber, setNewRtNumber] = useState('');
  const [editingRt, setEditingRt] = useState(null); // { oldRt, rw, desaId }

  // Form State Desa
  const [desaFormData, setDesaFormData] = useState({
    kodeDesa: '',
    namaDesa: '',
    kecamatan: '',
    kabupaten: '',
    provinsi: '',
    alamatSekretariat: '',
    posKeamanan: '',
    rwInput: '010, 011',
    rtInput: '001, 002, 003, 004',
    isDefault: false,
  });

  const fetchDesas = async () => {
    setLoading(true);
    try {
      const res = await api.get('/desa');
      if (res.data && res.data.data) {
        const parsed = res.data.data.map((d) => ({
          ...d,
          daftarRw: typeof d.daftarRw === 'string' ? JSON.parse(d.daftarRw || '[]') : d.daftarRw || [],
          daftarRt: typeof d.daftarRt === 'string' ? JSON.parse(d.daftarRt || '{}') : d.daftarRt || {},
        }));
        setDesas(parsed);
        localStorage.setItem('simrt_desas_cache', JSON.stringify(parsed));
      }
    } catch (err) {
      console.warn('API /desa offline, memuat data lokal:', err);
      const cached = localStorage.getItem('simrt_desas_cache');
      if (cached) {
        setDesas(JSON.parse(cached));
      } else {
        setDesas(DEFAULT_DESAS_LOCAL);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDesas();
  }, []);

  // Update selection defaults when desas load
  useEffect(() => {
    if (desas.length > 0) {
      if (!selectedDesaForRw) setSelectedDesaForRw(String(desas[0].id));
      if (!selectedDesaForRt) {
        setSelectedDesaForRt(String(desas[0].id));
        const rwList = desas[0].daftarRw || [];
        if (rwList.length > 0) setSelectedRwForRt(rwList[0]);
      }
    }
  }, [desas]);

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3500);
  };

  // Sync state to backend & localStorage
  const saveDesaToBackendOrLocal = async (updatedDesa) => {
    try {
      await api.put(`/desa/${updatedDesa.id}`, updatedDesa);
    } catch (err) {
      console.warn('Simpan ke backend offline, data diperbarui di memori lokal:', err);
    }
    const updatedList = desas.map((d) => (d.id === updatedDesa.id ? updatedDesa : d));
    setDesas(updatedList);
    localStorage.setItem('simrt_desas_cache', JSON.stringify(updatedList));
  };

  // ================= CRUD DESA =================
  const handleOpenDesaModal = (desa = null) => {
    if (desa) {
      setEditingDesa(desa);
      const rwArr = Array.isArray(desa.daftarRw) ? desa.daftarRw : [];
      let rtArr = [];
      if (Array.isArray(desa.daftarRt)) {
        rtArr = desa.daftarRt;
      } else if (typeof desa.daftarRt === 'object' && desa.daftarRt !== null) {
        rtArr = desa.daftarRt[rwArr[0]] || Object.values(desa.daftarRt).flat() || ['001', '002', '003'];
      }
      setDesaFormData({
        kodeDesa: desa.kodeDesa || String(desa.id || ''),
        namaDesa: desa.namaDesa || '',
        kecamatan: desa.kecamatan || '',
        kabupaten: desa.kabupaten || '',
        provinsi: desa.provinsi || '',
        alamatSekretariat: desa.alamatSekretariat || '',
        posKeamanan: desa.posKeamanan || '',
        rwInput: rwArr.join(', '),
        rtInput: rtArr.join(', '),
        isDefault: !!desa.isDefault,
      });
    } else {
      setEditingDesa(null);
      setDesaFormData({
        kodeDesa: '',
        namaDesa: '',
        kecamatan: '',
        kabupaten: 'Kota / Kabupaten',
        provinsi: 'DKI Jakarta',
        alamatSekretariat: 'Balai Pertemuan Warga',
        posKeamanan: '0812-3456-7890 (Siaga 24 Jam)',
        rwInput: '010, 011',
        rtInput: '001, 002, 003, 004',
        isDefault: false,
      });
    }
    setShowDesaModal(true);
  };

  const handleSubmitDesa = async (e) => {
    e.preventDefault();
    const rwList = desaFormData.rwInput
      .split(',')
      .map((s) => s.trim().padStart(3, '0'))
      .filter(Boolean);
    const rtList = desaFormData.rtInput
      .split(',')
      .map((s) => s.trim().padStart(3, '0'))
      .filter(Boolean);

    const rtMap = {};
    rwList.forEach((rw) => {
      rtMap[rw] = [...rtList];
    });

    const payload = {
      kodeDesa: desaFormData.kodeDesa || String(Date.now()).slice(-4),
      namaDesa: desaFormData.namaDesa,
      kecamatan: desaFormData.kecamatan,
      kabupaten: desaFormData.kabupaten,
      provinsi: desaFormData.provinsi,
      alamatSekretariat: desaFormData.alamatSekretariat,
      posKeamanan: desaFormData.posKeamanan,
      daftarRw: rwList,
      daftarRt: rtMap,
      isDefault: desaFormData.isDefault,
    };

    try {
      if (editingDesa) {
        await api.put(`/desa/${editingDesa.id}`, payload);
        showToast(`Wilayah ${desaFormData.namaDesa} berhasil diperbarui!`);
      } else {
        await api.post('/desa', payload);
        showToast(`Wilayah baru ${desaFormData.namaDesa} berhasil ditambahkan!`);
      }
      setShowDesaModal(false);
      fetchDesas();
    } catch (err) {
      let updated;
      if (editingDesa) {
        updated = desas.map((d) => (d.id === editingDesa.id ? { ...d, ...payload } : d));
      } else {
        const newId = desas.length > 0 ? Math.max(...desas.map((d) => Number(d.id) || 0)) + 1 : 1;
        updated = [...desas, { ...payload, id: newId }];
      }
      setDesas(updated);
      localStorage.setItem('simrt_desas_cache', JSON.stringify(updated));
      showToast(`Wilayah ${desaFormData.namaDesa} disimpan secara lokal!`);
      setShowDesaModal(false);
    }
  };

  const handleDeleteDesa = async (id, nama) => {
    if (!window.confirm(`Yakin ingin menghapus seluruh wilayah ${nama}?`)) return;
    try {
      await api.delete(`/desa/${id}`);
      showToast(`Wilayah ${nama} berhasil dihapus.`);
      fetchDesas();
    } catch (err) {
      const filtered = desas.filter((d) => d.id !== id);
      setDesas(filtered);
      localStorage.setItem('simrt_desas_cache', JSON.stringify(filtered));
      showToast(`Wilayah ${nama} dihapus.`);
    }
  };

  // ================= CRUD RW =================
  const activeDesaForRw = desas.find((d) => String(d.id) === String(selectedDesaForRw)) || desas[0];

  const handleOpenRwModal = (rw = null) => {
    if (rw) {
      setEditingRw({ oldRw: rw, desaId: activeDesaForRw.id });
      setNewRwNumber(rw);
    } else {
      setEditingRw(null);
      setNewRwNumber('');
    }
    setShowRwModal(true);
  };

  const handleSubmitRw = async (e) => {
    e.preventDefault();
    if (!activeDesaForRw) return;
    const cleanRw = newRwNumber.replace(/\D/g, '').padStart(3, '0');
    if (!cleanRw) return;

    let curRwList = [...(activeDesaForRw.daftarRw || [])];
    let curRtMap = { ...(activeDesaForRw.daftarRt || {}) };

    if (editingRw) {
      curRwList = curRwList.map((rw) => (rw === editingRw.oldRw ? cleanRw : rw));
      if (curRtMap[editingRw.oldRw]) {
        curRtMap[cleanRw] = curRtMap[editingRw.oldRw];
        delete curRtMap[editingRw.oldRw];
      }
    } else {
      if (curRwList.includes(cleanRw)) {
        alert(`RW ${cleanRw} sudah ada di ${activeDesaForRw.namaDesa}`);
        return;
      }
      curRwList.push(cleanRw);
      if (!curRtMap[cleanRw]) {
        curRtMap[cleanRw] = ['001', '002', '003'];
      }
    }

    const updatedDesa = {
      ...activeDesaForRw,
      daftarRw: curRwList,
      daftarRt: curRtMap,
    };

    await saveDesaToBackendOrLocal(updatedDesa);
    showToast(`RW ${cleanRw} berhasil disimpan di ${activeDesaForRw.namaDesa}!`);
    setShowRwModal(false);
    setNewRwNumber('');
  };

  const handleDeleteRw = async (rwToDelete) => {
    if (!window.confirm(`Hapus RW ${rwToDelete} dari ${activeDesaForRw.namaDesa}? Seluruh data RT di dalamnya akan ikut terhapus.`)) return;

    const curRwList = (activeDesaForRw.daftarRw || []).filter((rw) => rw !== rwToDelete);
    const curRtMap = { ...(activeDesaForRw.daftarRt || {}) };
    delete curRtMap[rwToDelete];

    const updatedDesa = {
      ...activeDesaForRw,
      daftarRw: curRwList,
      daftarRt: curRtMap,
    };

    await saveDesaToBackendOrLocal(updatedDesa);
    showToast(`RW ${rwToDelete} berhasil dihapus dari ${activeDesaForRw.namaDesa}.`);
  };

  // ================= CRUD RT =================
  const activeDesaForRt = desas.find((d) => String(d.id) === String(selectedDesaForRt)) || desas[0];
  const rwOptionsForRt = activeDesaForRt?.daftarRw || [];
  const currentRwRtList = (activeDesaForRt?.daftarRt && activeDesaForRt.daftarRt[selectedRwForRt]) || ['001', '002'];

  const handleOpenRtModal = (rt = null) => {
    if (rt) {
      setEditingRt({ oldRt: rt, rw: selectedRwForRt, desaId: activeDesaForRt.id });
      setNewRtNumber(rt);
    } else {
      setEditingRt(null);
      setNewRtNumber('');
    }
    setShowRtModal(true);
  };

  const handleSubmitRt = async (e) => {
    e.preventDefault();
    if (!activeDesaForRt || !selectedRwForRt) return;
    const cleanRt = newRtNumber.replace(/\D/g, '').padStart(3, '0');
    if (!cleanRt) return;

    const curRtMap = { ...(activeDesaForRt.daftarRt || {}) };
    let curList = [...(curRtMap[selectedRwForRt] || [])];

    if (editingRt) {
      curList = curList.map((rt) => (rt === editingRt.oldRt ? cleanRt : rt));
    } else {
      if (curList.includes(cleanRt)) {
        alert(`RT ${cleanRt} sudah terdaftar di RW ${selectedRwForRt}`);
        return;
      }
      curList.push(cleanRt);
    }

    curRtMap[selectedRwForRt] = curList;

    const updatedDesa = {
      ...activeDesaForRt,
      daftarRt: curRtMap,
    };

    await saveDesaToBackendOrLocal(updatedDesa);
    showToast(`RT ${cleanRt} berhasil disimpan di RW ${selectedRwForRt}!`);
    setShowRtModal(false);
    setNewRtNumber('');
  };

  const handleDeleteRt = async (rtToDelete) => {
    if (!window.confirm(`Hapus RT ${rtToDelete} dari RW ${selectedRwForRt}?`)) return;

    const curRtMap = { ...(activeDesaForRt.daftarRt || {}) };
    let curList = (curRtMap[selectedRwForRt] || []).filter((rt) => rt !== rtToDelete);
    curRtMap[selectedRwForRt] = curList;

    const updatedDesa = {
      ...activeDesaForRt,
      daftarRt: curRtMap,
    };

    await saveDesaToBackendOrLocal(updatedDesa);
    showToast(`RT ${rtToDelete} berhasil dihapus dari RW ${selectedRwForRt}.`);
  };

  const handleCopyLink = (desaId, rw = '010', rt = '001') => {
    const origin = window.location.origin;
    const link = `${origin}/?desa=${desaId}&rt=${rt}&rw=${rw}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopySuccess(`Link disalin: ?desa=${desaId}&rt=${rt}&rw=${rw}`);
      setTimeout(() => setCopySuccess(''), 3000);
    });
  };

  return (
    <div className="wilayah-container">
      {/* Header Halaman */}
      <div className="wilayah-header">
        <div>
          <h2>🏛️ Kelola Wilayah: Desa, RW & RT (Super Admin)</h2>
          <p className="wilayah-subtitle">
            Pusat manajemen multi-desa, multi-RW, dan multi-RT. Atur hierarki wilayah dengan leluasa. Seluruh footer, pendaftaran warga, dan header otomatis sinkron sesuai parameter link.
          </p>
        </div>
      </div>

      {notification && <div className="wilayah-alert-success">✅ {notification}</div>}
      {copySuccess && <div className="wilayah-alert-info">📋 {copySuccess}</div>}

      {/* Navigasi Sub Tab Khusus Wilayah */}
      <div className="wilayah-tab-bar">
        <button
          className={`tab-btn ${activeSubTab === 'desa' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('desa')}
        >
          🏢 1. Kelola Desa / Kelurahan
        </button>
        <button
          className={`tab-btn ${activeSubTab === 'rw' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('rw')}
        >
          🏛️ 2. Kelola RW
        </button>
        <button
          className={`tab-btn ${activeSubTab === 'rt' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('rt')}
        >
          🏘️ 3. Kelola RT
        </button>
        <button
          className={`tab-btn ${activeSubTab === 'links' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('links')}
        >
          🔗 4. Generator Link Uji Coba
        </button>
      </div>

      {loading ? (
        <div className="wilayah-loading">Memuat data hierarki wilayah...</div>
      ) : (
        <>
          {/* ================= TAB 1: KELOLA DESA ================= */}
          {activeSubTab === 'desa' && (
            <div className="tab-pane">
              <div className="tab-pane-header">
                <h3>Daftar Desa / Kelurahan ({desas.length})</h3>
                <button className="btn-add-desa" onClick={() => handleOpenDesaModal()}>
                  ➕ Tambah Desa Baru
                </button>
              </div>

              <div className="wilayah-grid">
                {desas.map((desa) => {
                  const rwList = Array.isArray(desa.daftarRw) ? desa.daftarRw : [];
                  const rts = Array.isArray(desa.daftarRt)
                    ? desa.daftarRt
                    : desa.daftarRt && typeof desa.daftarRt === 'object'
                    ? Object.values(desa.daftarRt).flat()
                    : ['001', '002'];
                  const uniqueRts = Array.from(new Set(rts));

                  return (
                    <div key={desa.id} className="wilayah-card">
                      <div className="wilayah-card-top">
                        <div className="wilayah-title-group">
                          <span className="wilayah-badge-code">ID: {desa.id} | Kode: {desa.kodeDesa}</span>
                          <h3>{desa.namaDesa}</h3>
                          <span className="wilayah-location">
                            📍 {desa.kecamatan}, {desa.kabupaten} ({desa.provinsi})
                          </span>
                        </div>
                        {desa.isDefault && <span className="badge-default">⭐ Desa Utama</span>}
                      </div>

                      <div className="wilayah-details">
                        <div className="detail-row">
                          <span className="detail-label">🏢 Kantor/Sekretariat:</span>
                          <span className="detail-val">{desa.alamatSekretariat || '-'}</span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">🚨 Pos Keamanan:</span>
                          <span className="detail-val">{desa.posKeamanan || '-'}</span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">🏛️ Jumlah RW:</span>
                          <span className="detail-val">{rwList.length} RW ({rwList.map((rw) => `RW ${rw}`).join(', ')})</span>
                        </div>
                      </div>

                      <div className="wilayah-card-actions">
                        <button className="btn-wilayah-btn edit" onClick={() => handleOpenDesaModal(desa)}>
                          ✏️ Edit Desa
                        </button>
                        <button className="btn-wilayah-btn delete" onClick={() => handleDeleteDesa(desa.id, desa.namaDesa)}>
                          🗑️ Hapus
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= TAB 2: KELOLA RW ================= */}
          {activeSubTab === 'rw' && (
            <div className="tab-pane">
              <div className="control-bar">
                <div className="control-group">
                  <label>Pilih Desa / Kelurahan:</label>
                  <select
                    value={selectedDesaForRw}
                    onChange={(e) => setSelectedDesaForRw(e.target.value)}
                    className="select-custom"
                  >
                    {desas.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.namaDesa} ({d.kecamatan})
                      </option>
                    ))}
                  </select>
                </div>
                <button className="btn-add-desa" onClick={() => handleOpenRwModal()}>
                  ➕ Tambah RW di {activeDesaForRw?.namaDesa}
                </button>
              </div>

              {activeDesaForRw && (
                <div className="sub-management-box">
                  <div className="sub-box-header">
                    <h4>🏛️ Daftar Rukun Warga (RW) di {activeDesaForRw.namaDesa}</h4>
                    <span>Total: {(activeDesaForRw.daftarRw || []).length} RW</span>
                  </div>

                  <div className="item-badge-grid">
                    {(activeDesaForRw.daftarRw || []).map((rw) => {
                      const countRt = ((activeDesaForRw.daftarRt && activeDesaForRw.daftarRt[rw]) || []).length;
                      return (
                        <div key={rw} className="item-manage-card">
                          <div className="item-manage-info">
                            <span className="item-icon">🏛️</span>
                            <div>
                              <strong>RW {rw}</strong>
                              <small style={{ display: 'block', color: '#64748b' }}>
                                Memiliki {countRt} Wilayah RT
                              </small>
                            </div>
                          </div>
                          <div className="item-manage-actions">
                            <button
                              className="btn-action-sm edit"
                              onClick={() => handleOpenRwModal(rw)}
                              title="Ubah nomor RW"
                            >
                              ✏️ Edit
                            </button>
                            <button
                              className="btn-action-sm delete"
                              onClick={() => handleDeleteRw(rw)}
                              title="Hapus RW"
                            >
                              🗑️ Hapus
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 3: KELOLA RT ================= */}
          {activeSubTab === 'rt' && (
            <div className="tab-pane">
              <div className="control-bar">
                <div className="control-group">
                  <label>Pilih Desa:</label>
                  <select
                    value={selectedDesaForRt}
                    onChange={(e) => {
                      setSelectedDesaForRt(e.target.value);
                      const target = desas.find((d) => String(d.id) === e.target.value);
                      if (target && target.daftarRw?.length > 0) {
                        setSelectedRwForRt(target.daftarRw[0]);
                      }
                    }}
                    className="select-custom"
                  >
                    {desas.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.namaDesa}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="control-group">
                  <label>Pilih RW:</label>
                  <select
                    value={selectedRwForRt}
                    onChange={(e) => setSelectedRwForRt(e.target.value)}
                    className="select-custom"
                  >
                    {rwOptionsForRt.map((rw) => (
                      <option key={rw} value={rw}>
                        RW {rw}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  className="btn-add-desa"
                  onClick={() => handleOpenRtModal()}
                  disabled={!selectedRwForRt}
                >
                  ➕ Tambah RT di RW {selectedRwForRt}
                </button>
              </div>

              {activeDesaForRt && selectedRwForRt && (
                <div className="sub-management-box">
                  <div className="sub-box-header">
                    <h4>🏘️ Daftar Rukun Tetangga (RT) di RW {selectedRwForRt} — {activeDesaForRt.namaDesa}</h4>
                    <span>Total: {currentRwRtList.length} RT</span>
                  </div>

                  <div className="item-badge-grid">
                    {currentRwRtList.map((rt) => (
                      <div key={rt} className="item-manage-card">
                        <div className="item-manage-info">
                          <span className="item-icon">🏘️</span>
                          <div>
                            <strong>RT {rt}</strong>
                            <small style={{ display: 'block', color: '#64748b' }}>
                              RW {selectedRwForRt} • {activeDesaForRt.namaDesa}
                            </small>
                          </div>
                        </div>
                        <div className="item-manage-actions">
                          <button
                            className="btn-action-sm edit"
                            onClick={() => handleOpenRtModal(rt)}
                            title="Ubah nomor RT"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            className="btn-action-sm delete"
                            onClick={() => handleDeleteRt(rt)}
                            title="Hapus RT"
                          >
                            🗑️ Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 4: GENERATOR LINK ================= */}
          {activeSubTab === 'links' && (
            <div className="tab-pane">
              <div className="tab-pane-header">
                <h3>🔗 Daftar Link Uji Coba Multi-Wilayah</h3>
                <p className="tab-desc">
                  Setiap link otomatis mengisi Desa, RW, dan RT yang dituju. Klik <strong>Salin</strong> untuk membagikan kepada warga atau pengurus wilayah terkait.
                </p>
              </div>

              <div className="links-table-wrapper">
                <table className="links-table">
                  <thead>
                    <tr>
                      <th>Desa / Kelurahan</th>
                      <th>RW</th>
                      <th>RT</th>
                      <th>Parameter URL</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {desas.map((d) => {
                      const rwList = Array.isArray(d.daftarRw) ? d.daftarRw : [];
                      return rwList.map((rw) => {
                        const rts = (d.daftarRt && d.daftarRt[rw]) || ['001'];
                        return rts.map((rt) => {
                          const query = `?desa=${d.id}&rt=${rt}&rw=${rw}`;
                          const fullUrl = `${window.location.origin}/${query}`;
                          return (
                            <tr key={`${d.id}-${rw}-${rt}`}>
                              <td><strong>{d.namaDesa}</strong> ({d.kecamatan})</td>
                              <td><span className="pill-rw">RW {rw}</span></td>
                              <td><span className="pill-rt">RT {rt}</span></td>
                              <td><code className="query-code">{query}</code></td>
                              <td>
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  <button
                                    className="btn-trial-pill"
                                    onClick={() => handleCopyLink(d.id, rw, rt)}
                                  >
                                    📋 Salin
                                  </button>
                                  <a
                                    href={fullUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn-trial-pill"
                                    style={{ textDecoration: 'none' }}
                                  >
                                    🚀 Buka
                                  </a>
                                </div>
                              </td>
                            </tr>
                          );
                        });
                      });
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* MODAL DESA */}
      {showDesaModal && (
        <div className="wilayah-modal-overlay">
          <div className="wilayah-modal-content">
            <div className="modal-header">
              <h3>{editingDesa ? '✏️ Edit Desa / Kelurahan' : '➕ Tambah Desa Baru'}</h3>
              <button className="btn-close-modal" onClick={() => setShowDesaModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmitDesa} className="wilayah-modal-form">
              <div className="form-grid-2">
                <div className="form-group">
                  <label>ID / Kode Desa *</label>
                  <input
                    type="text"
                    required
                    value={desaFormData.kodeDesa}
                    onChange={(e) => setDesaFormData({ ...desaFormData, kodeDesa: e.target.value })}
                    placeholder="Contoh: 5"
                  />
                </div>
                <div className="form-group">
                  <label>Nama Desa / Kelurahan *</label>
                  <input
                    type="text"
                    required
                    value={desaFormData.namaDesa}
                    onChange={(e) => setDesaFormData({ ...desaFormData, namaDesa: e.target.value })}
                    placeholder="Contoh: Desa Sukamaju"
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Kecamatan *</label>
                  <input
                    type="text"
                    required
                    value={desaFormData.kecamatan}
                    onChange={(e) => setDesaFormData({ ...desaFormData, kecamatan: e.target.value })}
                    placeholder="Contoh: Kecamatan Sejahtera"
                  />
                </div>
                <div className="form-group">
                  <label>Kabupaten / Kota</label>
                  <input
                    type="text"
                    value={desaFormData.kabupaten}
                    onChange={(e) => setDesaFormData({ ...desaFormData, kabupaten: e.target.value })}
                    placeholder="Contoh: Kabupaten Bekasi"
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Provinsi</label>
                  <input
                    type="text"
                    value={desaFormData.provinsi}
                    onChange={(e) => setDesaFormData({ ...desaFormData, provinsi: e.target.value })}
                    placeholder="Contoh: Jawa Barat"
                  />
                </div>
                <div className="form-group">
                  <label>Pos Keamanan (Footer & SOS)</label>
                  <input
                    type="text"
                    value={desaFormData.posKeamanan}
                    onChange={(e) => setDesaFormData({ ...desaFormData, posKeamanan: e.target.value })}
                    placeholder="Contoh: 0812-3456-7890 (Siaga 24 Jam)"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Alamat Kantor / Sekretariat (Ditampilkan di Footer)</label>
                <input
                  type="text"
                  value={desaFormData.alamatSekretariat}
                  onChange={(e) => setDesaFormData({ ...desaFormData, alamatSekretariat: e.target.value })}
                  placeholder="Contoh: Balai Pertemuan Warga RW 010"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowDesaModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn-save">
                  💾 Simpan Desa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL RW */}
      {showRwModal && (
        <div className="wilayah-modal-overlay">
          <div className="wilayah-modal-content" style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h3>{editingRw ? '✏️ Edit Nomor RW' : `➕ Tambah RW di ${activeDesaForRw?.namaDesa}`}</h3>
              <button className="btn-close-modal" onClick={() => setShowRwModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmitRw} className="wilayah-modal-form">
              <div className="form-group">
                <label>Nomor RW (3 digit angka) *</label>
                <input
                  type="text"
                  required
                  maxLength={5}
                  value={newRwNumber}
                  onChange={(e) => setNewRwNumber(e.target.value)}
                  placeholder="Contoh: 013"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowRwModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn-save">
                  💾 Simpan RW
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL RT */}
      {showRtModal && (
        <div className="wilayah-modal-overlay">
          <div className="wilayah-modal-content" style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h3>{editingRt ? '✏️ Edit Nomor RT' : `➕ Tambah RT di RW ${selectedRwForRt}`}</h3>
              <button className="btn-close-modal" onClick={() => setShowRtModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmitRt} className="wilayah-modal-form">
              <div className="form-group">
                <label>Nomor RT (3 digit angka) *</label>
                <input
                  type="text"
                  required
                  maxLength={5}
                  value={newRtNumber}
                  onChange={(e) => setNewRtNumber(e.target.value)}
                  placeholder="Contoh: 007"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowRtModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn-save">
                  💾 Simpan RT
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WilayahList;
