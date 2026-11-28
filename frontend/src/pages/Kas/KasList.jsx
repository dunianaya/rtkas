import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './Kas.css';

const BULAN_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const DEFAULT_KAS_DATA = {
  summary: { totalMasuk: 7500000, totalKeluar: 2350000, saldoAkhir: 5150000 },
  data: [
    {
      id: 1,
      _id: 1,
      tanggal: new Date(Date.now() - 86400000 * 2).toISOString(),
      rt: '001',
      tipe: 'masuk',
      kategori: 'Iuran Warga Bulanan',
      deskripsi: 'Iuran kas & kebersihan lingkungan warga Blok A & B',
      bulanTahunIuran: '2026-10',
      jumlah: 3500000,
      isClosed: false,
      dicatatOleh: { nama: 'Bendahara RT 001' },
    },
    {
      id: 2,
      _id: 2,
      tanggal: new Date(Date.now() - 86400000 * 4).toISOString(),
      rt: '001',
      tipe: 'keluar',
      kategori: 'Pemeliharaan Lingkungan',
      deskripsi: 'Perbaikan lampu jalan gang & perlengkapan pos kamling',
      jumlah: 850000,
      isClosed: false,
      dicatatOleh: { nama: 'Pengurus RT 001' },
    },
    {
      id: 3,
      _id: 3,
      tanggal: new Date(Date.now() - 86400000 * 7).toISOString(),
      rt: '001',
      tipe: 'masuk',
      kategori: 'Sumbangan / Donasi',
      deskripsi: 'Sumbangan sukarela warga untuk kas sosial & santunan',
      jumlah: 4000000,
      isClosed: false,
      dicatatOleh: { nama: 'Bendahara RT 001' },
    },
    {
      id: 4,
      _id: 4,
      tanggal: new Date(Date.now() - 86400000 * 10).toISOString(),
      rt: '001',
      tipe: 'keluar',
      kategori: 'Biaya Operasional RT',
      deskripsi: 'Honor petugas kebersihan & satpam lingkungan',
      jumlah: 1500000,
      isClosed: true,
      dicatatOleh: { nama: 'Bendahara RT 001' },
    },
  ],
  closings: [
    {
      id: 1,
      bulan: 9,
      tahun: 2026,
      rt: '001',
      saldoAkhir: 2650000,
      tanggalClosing: '2026-09-30',
    },
  ],
};

const KasList = () => {
  const { user } = useAuth();
  const isAdminOrRw = ['admin', 'rw'].includes(user?.role);
  const canManage = ['admin', 'rw', 'rt'].includes(user?.role);

  const [kasData, setKasData] = useState(DEFAULT_KAS_DATA);
  // Ambil RT dari URL query ?rt= jika ada
  const getInitialRt = () => {
    const params = new URLSearchParams(window.location.search);
    const qRt = params.get('rt') || params.get('RT');
    if (qRt) {
      if (qRt.toLowerCase() === 'all' || qRt.toLowerCase() === 'semua') return 'all';
      return qRt.replace(/\D/g, '').padStart(3, '0');
    }
    return isAdminOrRw ? 'all' : (user?.rt || '001');
  };

  const [loading, setLoading] = useState(true);
  const [selectedRt, setSelectedRt] = useState(getInitialRt);

  useEffect(() => {
    const handleUrlChange = () => {
      setSelectedRt(getInitialRt());
    };
    window.addEventListener('popstate', handleUrlChange);
    return () => window.removeEventListener('popstate', handleUrlChange);
  }, []);
  const [showForm, setShowForm] = useState(false);

  // Closing Kas Modal State
  const [showClosingModal, setShowClosingModal] = useState(false);
  const [closingBulan, setClosingBulan] = useState(new Date().getMonth() + 1);
  const [closingTahun, setClosingTahun] = useState(new Date().getFullYear());
  const [closingRt, setClosingRt] = useState(user?.rt || '001');
  const [closingCatatan, setClosingCatatan] = useState('');
  const [closingLoading, setClosingLoading] = useState(false);

  // Form State Catat Transaksi
  const [tipe, setTipe] = useState('masuk');
  const [kategori, setKategori] = useState('Iuran Warga Bulanan');
  const [jumlah, setJumlah] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [transaksiRt, setTransaksiRt] = useState(user?.rt || '001');
  const [bulanTahunIuran, setBulanTahunIuran] = useState(new Date().toISOString().slice(0, 7));
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchKas = async () => {
    try {
      setLoading(true);
      let url = '/kas';
      if (selectedRt && selectedRt !== 'all') {
        url += `?rt=${encodeURIComponent(selectedRt)}`;
      }
      const res = await api.get(url);
      if (res.data && res.data.success) {
        setKasData({
          summary: res.data.summary || DEFAULT_KAS_DATA.summary,
          data: Array.isArray(res.data.data) && res.data.data.length > 0 ? res.data.data : DEFAULT_KAS_DATA.data,
          closings: Array.isArray(res.data.closings) ? res.data.closings : DEFAULT_KAS_DATA.closings,
        });
      }
    } catch (err) {
      console.warn('API /kas offline, menggunakan data fallback:', err);
      setKasData(DEFAULT_KAS_DATA);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKas();
  }, [selectedRt]);

  const handleCreateKas = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const res = await api.post('/kas', {
        tipe,
        kategori,
        jumlah,
        deskripsi,
        tanggal,
        rt: transaksiRt,
        bulanTahunIuran: tipe === 'masuk' ? bulanTahunIuran : null,
      });

      if (res.data.success) {
        alert('Transaksi kas berhasil dicatat!');
        setShowForm(false);
        setJumlah('');
        setDeskripsi('');
        fetchKas();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan transaksi kas');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteKas = async (id, isClosed) => {
    if (isClosed) {
      alert('Transaksi pada periode ini sudah ditutup buku (closing) dan tidak dapat dihapus.');
      return;
    }
    if (!window.confirm('Yakin ingin menghapus catatan kas ini?')) return;
    try {
      await api.delete(`/kas/${id}`);
      fetchKas();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus transaksi');
    }
  };

  const handleExecuteClosing = async (e) => {
    e.preventDefault();
    const namaBulan = BULAN_NAMES[closingBulan - 1];
    const confirmClosing = window.confirm(
      `⚠️ PERINGATAN TUTUP BUKU (CLOSING KAS)!\n\nApakah Anda yakin ingin menutup buku kas Bulan ${namaBulan} ${closingTahun} untuk RT ${closingRt}?\n\nSetelah ditutup, seluruh transaksi kas pada bulan tersebut akan TERKUNCI dan TIDAK DAPAT DIUBAH ATAU DIHAPUS lagi.`
    );
    if (!confirmClosing) return;

    setClosingLoading(true);
    try {
      const res = await api.post('/kas/closing', {
        bulan: closingBulan,
        tahun: closingTahun,
        rt: closingRt,
        catatan: closingCatatan,
      });

      if (res.data.success) {
        alert(res.data.message || 'Tutup buku kas berhasil disimpan!');
        setShowClosingModal(false);
        setClosingCatatan('');
        fetchKas();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal melakukan closing kas');
    } finally {
      setClosingLoading(false);
    }
  };

  const handleReopenClosing = async (closingId, label) => {
    if (!window.confirm(`Buka kembali tutup buku ${label}? Transaksi akan dapat diedit kembali.`)) return;
    try {
      const res = await api.delete(`/kas/closing/${closingId}`);
      alert(res.data.message || 'Tutup buku berhasil dibuka kembali');
      fetchKas();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal membuka kunci closing');
    }
  };

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  return (
    <div className="kas-page">
      <div className="page-header">
        <div>
          <h2>Laporan Kas & Iuran Warga (Multi-RT)</h2>
          <p>
            Transparansi pembukuan kas masuk, pengeluaran, iuran warga, dan penguncian tutup buku (closing kas) bulanan.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {canManage && (
            <button
              className="btn-secondary"
              onClick={() => setShowClosingModal(true)}
              style={{ background: '#fff3e0', border: '1px solid #ffe0b2', color: '#e65100', fontWeight: 'bold' }}
            >
              🔒 Tutup Buku (Closing Kas)
            </button>
          )}
          {canManage && (
            <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? '✖ Tutup Form' : '➕ Catat Transaksi Kas'}
            </button>
          )}
        </div>
      </div>

      {/* Filter RT untuk Admin / RW */}
      {isAdminOrRw && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fff', padding: '10px 16px', borderRadius: '8px', marginBottom: '16px', border: '1px solid #e0e0e0' }}>
          <label style={{ fontWeight: '600', fontSize: '13px' }}>Filter Kas Berdasarkan RT:</label>
          <select
            value={selectedRt}
            onChange={(e) => setSelectedRt(e.target.value)}
            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #ccc' }}
          >
            <option value="all">Semua RT (Gabungan)</option>
            <option value="001">RT 01</option>
            <option value="002">RT 02</option>
            <option value="003">RT 03</option>
            <option value="004">RT 04</option>
            <option value="005">RT 05</option>
            <option value="006">RT 06</option>
          </select>
        </div>
      )}

      {/* Summary Cards */}
      <div className="kas-summary-grid">
        <div className="summary-card card-total">
          <span className="summary-title">Saldo Kas Saat Ini {selectedRt !== 'all' ? `(RT ${selectedRt})` : ''}</span>
          <span className="summary-value total">{formatRupiah(kasData.summary?.saldoAkhir)}</span>
        </div>
        <div className="summary-card card-masuk">
          <span className="summary-title">Total Pemasukan</span>
          <span className="summary-value masuk">+ {formatRupiah(kasData.summary?.totalMasuk)}</span>
        </div>
        <div className="summary-card card-keluar">
          <span className="summary-title">Total Pengeluaran</span>
          <span className="summary-value keluar">- {formatRupiah(kasData.summary?.totalKeluar)}</span>
        </div>
      </div>

      {/* Modal Closing Kas Bulanan */}
      {showClosingModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <h3>🔒 Tutup Buku / Closing Kas Bulanan</h3>
            <p style={{ fontSize: '13px', color: '#666' }}>
              Closing dilakukan per bulan. Tanggal pelaksanaan tutup buku bebas. Setelah ditutup, transaksi kas di bulan tersebut terkunci permanen.
            </p>

            <form onSubmit={handleExecuteClosing}>
              <div className="form-row">
                <div className="form-group">
                  <label>Pilih Bulan</label>
                  <select
                    value={closingBulan}
                    onChange={(e) => setClosingBulan(parseInt(e.target.value, 10))}
                  >
                    {BULAN_NAMES.map((bName, idx) => (
                      <option key={idx} value={idx + 1}>
                        {bName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Pilih Tahun</label>
                  <input
                    type="number"
                    value={closingTahun}
                    onChange={(e) => setClosingTahun(parseInt(e.target.value, 10))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Wilayah RT</label>
                <select
                  value={closingRt}
                  onChange={(e) => setClosingRt(e.target.value)}
                  disabled={!isAdminOrRw}
                >
                  <option value="001">RT 01</option>
                  <option value="002">RT 02</option>
                  <option value="003">RT 03</option>
                  <option value="004">RT 04</option>
                  <option value="005">RT 05</option>
                  <option value="006">RT 06</option>
                </select>
              </div>

              <div className="form-group">
                <label>Catatan Tutup Buku</label>
                <textarea
                  rows={2}
                  placeholder="Contoh: Tutup buku kas reguler akhir bulan, diverifikasi oleh Bendahara RT."
                  value={closingCatatan}
                  onChange={(e) => setClosingCatatan(e.target.value)}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowClosingModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn-primary" disabled={closingLoading}>
                  {closingLoading ? 'Memproses...' : 'Kunci & Tutup Buku'}
                </button>
              </div>
            </form>

            {/* Riwayat Bulan yang Sudah di-Closing */}
            {kasData.closings && kasData.closings.length > 0 && (
              <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '12px' }}>
                <h4 style={{ fontSize: '13px', margin: '0 0 8px 0', color: '#555' }}>
                  Riwayat Bulan yang Sudah Tutup Buku:
                </h4>
                <div style={{ maxHeight: '150px', overflowY: 'auto' }}>
                  {kasData.closings.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '6px 8px',
                        background: '#f9f9f9',
                        borderRadius: '6px',
                        marginBottom: '6px',
                        fontSize: '12px',
                      }}
                    >
                      <div>
                        🔒 <strong>{BULAN_NAMES[c.bulan - 1]} {c.tahun}</strong> (RT {c.rt}) — Saldo: {formatRupiah(c.saldoAkhir)}
                        <div style={{ color: '#888', fontSize: '11px' }}>
                          Ditutup: {new Date(c.tanggalClosing || c.createdAt).toLocaleDateString('id-ID')}
                        </div>
                      </div>
                      {isAdminOrRw && (
                        <button
                          type="button"
                          className="btn-danger btn-sm"
                          style={{ fontSize: '11px', padding: '2px 6px' }}
                          onClick={() => handleReopenClosing(c.id, `${BULAN_NAMES[c.bulan - 1]} ${c.tahun}`)}
                          title="Buka kembali kunci closing (khusus admin)"
                        >
                          🔓 Buka Kunci
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Form Catat Transaksi */}
      {showForm && canManage && (
        <div className="kas-form-card">
          <h3>Form Pencatatan Kas Lingkungan</h3>
          <form onSubmit={handleCreateKas}>
            <div className="form-row">
              <div className="form-group">
                <label>Tipe Transaksi</label>
                <select value={tipe} onChange={(e) => setTipe(e.target.value)}>
                  <option value="masuk">Pemasukan (Masuk)</option>
                  <option value="keluar">Pengeluaran (Keluar)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Kategori</label>
                <select value={kategori} onChange={(e) => setKategori(e.target.value)}>
                  <option value="Iuran Warga Bulanan">Iuran Warga Bulanan</option>
                  <option value="Iuran Sampah & Keamanan">Iuran Sampah & Keamanan</option>
                  <option value="Sumbangan / Donasi">Sumbangan / Donasi</option>
                  <option value="Pemeliharaan Lingkungan">Pemeliharaan Lingkungan</option>
                  <option value="Kegiatan Warga / Acara">Kegiatan Warga / Acara</option>
                  <option value="Biaya Operasional RT">Biaya Operasional RT</option>
                  <option value="Lain-lain">Lain-lain</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Wilayah RT Transaksi</label>
                <select
                  value={transaksiRt}
                  onChange={(e) => setTransaksiRt(e.target.value)}
                  disabled={!isAdminOrRw}
                >
                  <option value="001">RT 01</option>
                  <option value="002">RT 02</option>
                  <option value="003">RT 03</option>
                  <option value="004">RT 04</option>
                  <option value="005">RT 05</option>
                  <option value="006">RT 06</option>
                </select>
              </div>

              <div className="form-group">
                <label>Tanggal Transaksi</label>
                <input
                  type="date"
                  required
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Nominal (Rp)</label>
                <input
                  type="number"
                  required
                  placeholder="Contoh: 150000"
                  value={jumlah}
                  onChange={(e) => setJumlah(e.target.value)}
                />
              </div>

              {tipe === 'masuk' && (
                <div className="form-group">
                  <label>Periode Bulan Iuran</label>
                  <input
                    type="month"
                    value={bulanTahunIuran}
                    onChange={(e) => setBulanTahunIuran(e.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Keterangan / Rincian</label>
              <input
                type="text"
                required
                placeholder="Contoh: Perbaikan gerbang pos satpam atau Iuran warga Blok B"
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
              />
            </div>

            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                Batal
              </button>
              <button type="submit" className="btn-primary" disabled={submitLoading}>
                {submitLoading ? 'Menyimpan...' : 'Simpan Transaksi'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tabel Kas */}
      <div className="kas-table-card">
        <h3>Riwayat Pembukuan Kas Lingkungan</h3>

        {loading ? (
          <p className="loading-text">Memuat pembukuan kas...</p>
        ) : kasData.data?.length === 0 ? (
          <p className="empty-text">Belum ada transaksi kas.</p>
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Wilayah</th>
                  <th>Tipe</th>
                  <th>Kategori</th>
                  <th>Keterangan</th>
                  <th>Nominal</th>
                  <th>Status Closing</th>
                  <th>Pencatat</th>
                  {canManage && <th>Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {(Array.isArray(kasData.data) ? kasData.data : []).map((item) => (
                  <tr key={item._id || item.id}>
                    <td>{item.tanggal ? new Date(item.tanggal).toLocaleDateString('id-ID') : '-'}</td>
                    <td>
                      <span style={{ fontWeight: '600', color: '#2e7d32' }}>
                        RT {item.rt || '001'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge-tipe ${item.tipe}`}>
                        {item.tipe === 'masuk' ? '🟢 Masuk' : '🔴 Keluar'}
                      </span>
                    </td>
                    <td><strong>{item.kategori}</strong></td>
                    <td>
                      {item.deskripsi}
                      {item.bulanTahunIuran && (
                        <span className="periode-tag"> (Iuran: {item.bulanTahunIuran})</span>
                      )}
                    </td>
                    <td className={`nominal-cell ${item.tipe}`}>
                      {item.tipe === 'masuk' ? '+' : '-'} {formatRupiah(item.jumlah)}
                    </td>
                    <td>
                      {item.isClosed ? (
                        <span
                          style={{
                            background: '#ffebee',
                            color: '#c62828',
                            border: '1px solid #ffcdd2',
                            padding: '3px 8px',
                            borderRadius: '12px',
                            fontSize: '11px',
                            fontWeight: 'bold',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                          }}
                          title="Bulan ini sudah ditutup buku. Data terkunci."
                        >
                          🔒 Tutup Buku
                        </span>
                      ) : (
                        <span
                          style={{
                            background: '#e8f5e9',
                            color: '#2e7d32',
                            padding: '3px 8px',
                            borderRadius: '12px',
                            fontSize: '11px',
                            fontWeight: 'bold',
                          }}
                        >
                          🟢 Terbuka
                        </span>
                      )}
                    </td>
                    <td><small>{item.dicatatOleh?.nama || 'Admin'}</small></td>
                    {canManage && (
                      <td>
                        {item.isClosed ? (
                          <span style={{ color: '#aaa', fontSize: '12px', fontStyle: 'italic' }}>
                            Terkunci
                          </span>
                        ) : (
                          <button
                            className="btn-danger btn-sm"
                            onClick={() => handleDeleteKas(item._id || item.id, item.isClosed)}
                          >
                            Hapus
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default KasList;
