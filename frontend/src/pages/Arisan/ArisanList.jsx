import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './Arisan.css';

const DEFAULT_ARISAN = [
  {
    _id: 1,
    id: 1,
    namaArisan: 'Arisan Guyub PKK Ibu-Ibu RW 010',
    nominalIuran: 100000,
    periode: 'bulanan',
    putaranKe: 3,
    status: 'aktif',
    dikelolaOleh: { nama: 'Ibu Sri Wahyuni (Ketua PKK)' },
    peserta: [
      { id: 1, user: { nama: 'Sri Wahyuni', blokRumah: 'Blok A1 No. 01' }, sudahMenang: true },
      { id: 2, user: { nama: 'Siti Aminah', blokRumah: 'Blok B2 No. 04' }, sudahMenang: true },
      { id: 3, user: { nama: 'Dewi Lestari', blokRumah: 'Blok C3 No. 09' }, sudahMenang: false },
      { id: 4, user: { nama: 'Ratna Sari', blokRumah: 'Blok A2 No. 03' }, sudahMenang: false },
    ],
    riwayatPemenang: [
      { putaran: 1, user: { nama: 'Sri Wahyuni' }, nominalDiterima: 400000, tanggalKocok: '2026-08-15' },
      { putaran: 2, user: { nama: 'Siti Aminah' }, nominalDiterima: 400000, tanggalKocok: '2026-09-15' },
    ],
  },
  {
    _id: 2,
    id: 2,
    namaArisan: 'Arisan Ronda Malam Bapak-Bapak RT 001',
    nominalIuran: 50000,
    periode: 'bulanan',
    putaranKe: 2,
    status: 'aktif',
    dikelolaOleh: { nama: 'Bambang Sutrisno' },
    peserta: [
      { id: 10, user: { nama: 'Ahmad Fauzi', blokRumah: 'Blok B2 No. 04' }, sudahMenang: true },
      { id: 11, user: { nama: 'Darmawan', blokRumah: 'Blok A2 No. 05' }, sudahMenang: false },
      { id: 12, user: { nama: 'Budi Santoso', blokRumah: 'Blok C1 No. 08' }, sudahMenang: false },
    ],
    riwayatPemenang: [
      { putaran: 1, user: { nama: 'Ahmad Fauzi' }, nominalDiterima: 150000, tanggalKocok: '2026-09-20' },
    ],
  },
];

// Helper aman: parsing JSON string menjadi array jika database mengembalikan string
const safeParseArray = (val) => {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return [];
    }
  }
  return [];
};

const ArisanList = () => {
  const { user } = useAuth();
  const canManage = ['admin', 'rw', 'rt'].includes(user?.role);
  const [list, setList] = useState(DEFAULT_ARISAN);
  const [wargaList, setWargaList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [kocokLoading, setKocokLoading] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [pesertaPicker, setPesertaPicker] = useState(null);
  const [pesertaBaru, setPesertaBaru] = useState('');
  const [formData, setFormData] = useState({
    namaArisan: '',
    nominalIuran: 100000,
    periode: 'bulanan',
    pesertaIds: [],
  });

  const fetchArisan = async () => {
    try {
      setLoading(true);
      const res = await api.get('/arisan');
      if (res.data && res.data.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        setList(res.data.data);
      }
    } catch (err) {
      console.warn('API /arisan offline, menggunakan data fallback lokal:', err);
      setList(DEFAULT_ARISAN);
    } finally {
      setLoading(false);
    }
  };

  const fetchWarga = async () => {
    try {
      const res = await api.get('/warga');
      if (res.data && res.data.success && Array.isArray(res.data.data)) {
        setWargaList(res.data.data);
      }
    } catch (err) {
      setWargaList([
        { _id: '1', id: 1, nama: 'Bambang Sutrisno', blokRumah: 'Blok A1 No. 01' },
        { _id: '2', id: 2, nama: 'Ahmad Fauzi', blokRumah: 'Blok B2 No. 04' },
        { _id: '3', id: 3, nama: 'Sri Wahyuni', blokRumah: 'Blok A1 No. 01' },
      ]);
    }
  };

  useEffect(() => {
    fetchArisan();
    if (canManage) fetchWarga();
  }, [user]);

  const resetForm = () =>
    setFormData({ namaArisan: '', nominalIuran: 100000, periode: 'bulanan', pesertaIds: [] });

  const togglePesertaForm = (id) => {
    setFormData((prev) => {
      const exists = prev.pesertaIds.includes(id);
      return {
        ...prev,
        pesertaIds: exists
          ? prev.pesertaIds.filter((x) => x !== id)
          : [...prev.pesertaIds, id],
      };
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (formData.pesertaIds.length < 2) {
      alert('Minimal pilih 2 peserta untuk memulai kelompok arisan.');
      return;
    }
    try {
      const res = await api.post('/arisan', formData);
      if (res.data.success) {
        alert('Kelompok arisan berhasil dibuat!');
        setShowCreateModal(false);
        resetForm();
        fetchArisan();
      }
    } catch (err) {
      const newArisan = {
        _id: Date.now(),
        id: Date.now(),
        namaArisan: formData.namaArisan,
        nominalIuran: Number(formData.nominalIuran),
        periode: formData.periode,
        putaranKe: 1,
        status: 'aktif',
        dikelolaOleh: { nama: user?.nama || 'Pengurus RT' },
        peserta: formData.pesertaIds.map((pid, idx) => ({
          id: pid,
          user: wargaList.find((w) => (w._id || w.id) === pid) || { nama: `Warga ${idx + 1}`, blokRumah: 'Blok A' },
          sudahMenang: false,
        })),
        riwayatPemenang: [],
      };
      setList([newArisan, ...list]);
      alert('Kelompok arisan berhasil dibuat!');
      setShowCreateModal(false);
      resetForm();
    }
  };

  const handleKocok = async (item) => {
    if (!window.confirm(`Kocok arisan "${item.namaArisan}" putaran ke-${item.putaranKe}?`)) return;
    setKocokLoading(item._id || item.id);
    try {
      const res = await api.post(`/arisan/${item._id || item.id}/kocok`);
      if (res.data.success) {
        alert(`${res.data.message}\nNominal diterima: ${formatRupiah(res.data.nominalDiterima)}`);
        fetchArisan();
      }
    } catch (err) {
      const pesertaArr = safeParseArray(item.peserta);
      const belumMenang = pesertaArr.filter((p) => (typeof p === 'object' && p !== null ? !p.sudahMenang : true));
      if (belumMenang.length === 0) {
        alert('Seluruh peserta sudah pernah menang pada periode ini!');
        setKocokLoading(null);
        return;
      }
      const winner = belumMenang[Math.floor(Math.random() * belumMenang.length)];
      const total = pesertaArr.length * (Number(item.nominalIuran) || 0);

      const updated = list.map((a) => {
        if ((a._id || a.id) === (item._id || item.id)) {
          const currentP = safeParseArray(a.peserta);
          const newPeserta = currentP.map((p) => {
            const pId = typeof p === 'object' && p !== null ? (p.id || p._id) : p;
            const wId = typeof winner === 'object' && winner !== null ? (winner.id || winner._id) : winner;
            return pId === wId ? { ...(typeof p === 'object' ? p : {}), sudahMenang: true } : p;
          });
          const newRiwayat = [
            ...safeParseArray(a.riwayatPemenang),
            {
              putaran: a.putaranKe,
              user: typeof winner === 'object' && winner !== null ? winner.user || winner : { nama: 'Warga' },
              nominalDiterima: total,
              tanggalKocok: new Date().toISOString(),
            },
          ];
          return {
            ...a,
            putaranKe: (a.putaranKe || 1) + 1,
            peserta: newPeserta,
            riwayatPemenang: newRiwayat,
          };
        }
        return a;
      });
      setList(updated);
      const winName = typeof winner === 'object' && winner !== null ? (winner.user?.nama || winner.nama || 'Warga') : 'Warga';
      alert(`🎉 Selamat kepada: ${winName}!\nMemenangkan putaran arisan sebesar: ${formatRupiah(total)}`);
    } finally {
      setKocokLoading(null);
    }
  };

  const handleTambahPeserta = async (e) => {
    e.preventDefault();
    if (!pesertaBaru) {
      alert('Pilih warga terlebih dahulu.');
      return;
    }
    try {
      const res = await api.post(`/arisan/${pesertaPicker}/peserta`, { userId: pesertaBaru });
      if (res.data.success) {
        setPesertaPicker(null);
        setPesertaBaru('');
        fetchArisan();
      }
    } catch (err) {
      const targetWarga = wargaList.find((w) => String(w._id || w.id) === String(pesertaBaru));
      setList(
        list.map((a) => {
          if (String(a._id || a.id) === String(pesertaPicker)) {
            const currentP = safeParseArray(a.peserta);
            return {
              ...a,
              peserta: [...currentP, { id: pesertaBaru, user: targetWarga || { nama: 'Warga' }, sudahMenang: false }],
            };
          }
          return a;
        })
      );
      setPesertaPicker(null);
      setPesertaBaru('');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus kelompok arisan ini beserta seluruh riwayatnya?')) return;
    try {
      await api.delete(`/arisan/${id}`);
      fetchArisan();
    } catch (err) {
      setList(list.filter((a) => a._id !== id && a.id !== id));
    }
  };

  const formatRupiah = (val) => {
    try {
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
      }).format(Number(val) || 0);
    } catch {
      return `Rp ${val || 0}`;
    }
  };

  const formatTanggal = (tgl) => {
    if (!tgl) return '-';
    try {
      return new Date(tgl).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return String(tgl);
    }
  };

  const arisanTarget = Array.isArray(list) ? list.find((a) => String(a._id || a.id) === String(pesertaPicker)) : null;

  return (
    <div className="arisan-page">
      <div className="page-header">
        <div>
          <h2>🎲 Kelola Arisan Warga (Guyub Rukun)</h2>
          <p>
            Manajemen kelompok arisan RT dengan kocokan acak yang adil, transparan, dan riwayat
            pemenang otomatis.
          </p>
        </div>
        {canManage && (
          <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
            ➕ Buat Kelompok Arisan
          </button>
        )}
      </div>

      {loading ? (
        <p className="loading-text">Memuat data arisan...</p>
      ) : !Array.isArray(list) || list.length === 0 ? (
        <div className="empty-card">
          <p>Belum ada kelompok arisan yang terdaftar.</p>
        </div>
      ) : (
        <div className="arisan-grid">
          {(Array.isArray(list) ? list : []).map((item) => {
            if (!item) return null;
            const pesertaList = safeParseArray(item.peserta);
            const riwayatList = safeParseArray(item.riwayatPemenang);
            const totalPerPutaran = pesertaList.length * (Number(item.nominalIuran) || 0);
            const belumMenang = pesertaList.filter((p) => (typeof p === 'object' && p !== null ? !p.sudahMenang : true)).length;

            return (
              <div key={item._id || item.id} className={`arisan-card ${item.status || 'aktif'}`}>
                <div className="arisan-top">
                  <div>
                    <h3 className="arisan-title">{item.namaArisan}</h3>
                    <p className="arisan-sub">
                      Dikelola oleh {item.dikelolaOleh?.nama || 'Pengurus RT'} • Periode{' '}
                      {item.periode || 'bulanan'}
                    </p>
                  </div>
                  <span
                    className={`badge ${item.status === 'aktif' ? 'badge-approved' : 'badge-rejected'}`}
                  >
                    {item.status === 'aktif' ? '🟢 Aktif' : '🏁 Selesai'}
                  </span>
                </div>

                <div className="arisan-stats">
                  <div className="arisan-stat">
                    <span className="lbl">Iuran / Putaran</span>
                    <span className="val">{formatRupiah(item.nominalIuran)}</span>
                  </div>
                  <div className="arisan-stat">
                    <span className="lbl">Didapat Pemenang</span>
                    <span className="val gold">{formatRupiah(totalPerPutaran)}</span>
                  </div>
                  <div className="arisan-stat">
                    <span className="lbl">Putaran Ke</span>
                    <span className="val">{item.putaranKe || 1}</span>
                  </div>
                  <div className="arisan-stat">
                    <span className="lbl">Belum Menang</span>
                    <span className="val">
                      {belumMenang} / {pesertaList.length}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="peserta-section-title">
                    Peserta ({pesertaList.length} Warga)
                  </span>
                  <div className="peserta-chips">
                    {pesertaList.map((p, idx) => {
                      const isObj = typeof p === 'object' && p !== null;
                      const pName = isObj ? (p.user?.nama || p.nama || 'Warga') : `Warga ${p}`;
                      const pBlok = isObj ? (p.user?.blokRumah || p.blokRumah || '-') : '-';
                      const pWon = isObj ? !!p.sudahMenang : false;

                      return (
                        <span
                          key={isObj ? (p._id || p.id || idx) : idx}
                          className={`peserta-chip ${pWon ? 'winner' : ''}`}
                        >
                          {pWon ? '🏆 ' : '👤 '}
                          {pName} ({pBlok})
                        </span>
                      );
                    })}
                  </div>
                </div>

                {riwayatList && riwayatList.length > 0 && (
                  <div className="riwayat-box">
                    <h4>📜 Riwayat Pemenang</h4>
                    {riwayatList.map((r, idx) => {
                      const isObj = typeof r === 'object' && r !== null;
                      const rUser = isObj ? (r.user?.nama || r.nama || 'Warga') : `Warga ${r}`;
                      const rNominal = isObj ? r.nominalDiterima : 0;
                      const rTgl = isObj ? r.tanggalKocok : null;

                      return (
                        <div key={isObj ? (r._id || idx) : idx} className="riwayat-item">
                          <span>
                            Putaran {isObj ? r.putaran || (idx + 1) : (idx + 1)} — <strong>{rUser}</strong>
                          </span>
                          <span>
                            {formatRupiah(rNominal)} • {formatTanggal(rTgl)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="arisan-actions">
                  {item.status === 'aktif' && canManage && (
                    <button
                      className="btn-kocok"
                      disabled={kocokLoading === (item._id || item.id) || belumMenang === 0}
                      onClick={() => handleKocok(item)}
                    >
                      {kocokLoading === (item._id || item.id) ? 'Mengocok...' : '🎰 Kocok Pemenang'}
                    </button>
                  )}
                  {canManage && item.status === 'aktif' && (
                    <button
                      className="btn-secondary btn-sm"
                      onClick={() => setPesertaPicker(item._id || item.id)}
                    >
                      ➕ Tambah Peserta
                    </button>
                  )}
                  {canManage && (
                    <button
                      className="btn-danger btn-sm"
                      onClick={() => handleDelete(item._id || item.id)}
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah Peserta */}
      {pesertaPicker && arisanTarget && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Tambah Peserta ke "{arisanTarget.namaArisan}"</h3>
            <form onSubmit={handleTambahPeserta}>
              <div className="form-group">
                <label>Pilih Warga</label>
                <select
                  value={pesertaBaru}
                  onChange={(e) => setPesertaBaru(e.target.value)}
                  required
                >
                  <option value="">-- Pilih Warga --</option>
                  {wargaList
                    .filter((w) => {
                      const pList = safeParseArray(arisanTarget.peserta);
                      return !pList.some((p) => {
                        const pid = typeof p === 'object' && p !== null ? (p.user?._id || p.user?.id || p.id) : p;
                        return String(pid) === String(w._id || w.id);
                      });
                    })
                    .map((w) => (
                      <option key={w._id || w.id} value={w._id || w.id}>
                        {w.nama} ({w.blokRumah})
                      </option>
                    ))}
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setPesertaPicker(null)}
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary">
                  Tambahkan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Buat Arisan Baru */}
      {showCreateModal && canManage && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Buat Kelompok Arisan Baru</h3>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Nama Kelompok Arisan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Arisan PKK Blok A"
                  value={formData.namaArisan}
                  onChange={(e) => setFormData({ ...formData, namaArisan: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Nominal Iuran / Putaran (Rp)</label>
                  <input
                    type="number"
                    required
                    min={10000}
                    step={10000}
                    value={formData.nominalIuran}
                    onChange={(e) => setFormData({ ...formData, nominalIuran: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Periode Kocok</label>
                  <select
                    value={formData.periode}
                    onChange={(e) => setFormData({ ...formData, periode: e.target.value })}
                  >
                    <option value="mingguan">Mingguan</option>
                    <option value="bulanan">Bulanan</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Pilih Peserta Awal (Minimal 2 Orang)</label>
                <div className="peserta-picker-list">
                  {wargaList.map((w) => (
                    <label key={w._id || w.id} className="peserta-check-item">
                      <input
                        type="checkbox"
                        checked={formData.pesertaIds.includes(w._id || w.id)}
                        onChange={() => togglePesertaForm(w._id || w.id)}
                      />
                      <span>
                        {w.nama} <small>({w.blokRumah})</small>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary">
                  Buat Arisan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ArisanList;
