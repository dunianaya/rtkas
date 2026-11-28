import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './PasarOnline.css';

const PasarOnline = () => {
  const { user } = useAuth();
  const isAdminOrRw = ['admin', 'rw'].includes(user?.role);

  const [produkList, setProdukList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRt, setSelectedRt] = useState('all');
  const [selectedKategori, setSelectedKategori] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State Tambah Produk
  const [formData, setFormData] = useState({
    namaProduk: '',
    harga: '',
    deskripsi: '',
    foto: '',
    kategori: 'Makanan & Minuman',
    noHpWa: user?.noHp || '',
    rt: user?.rt || '001',
  });
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchProduk = async () => {
    try {
      setLoading(true);
      let url = `/pasar-online?search=${encodeURIComponent(searchTerm)}`;
      if (selectedRt !== 'all') url += `&rt=${encodeURIComponent(selectedRt)}`;
      if (selectedKategori !== 'all') url += `&kategori=${encodeURIComponent(selectedKategori)}`;

      const res = await api.get(url);
      if (res.data.success) {
        setProdukList(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching produk:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduk();
  }, [searchTerm, selectedRt, selectedKategori]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('File yang dipilih harus berupa gambar (JPG, PNG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Otomatis kompres dan resize gambar foto jualan agar ringan & lancar diunggah
        const canvas = document.createElement('canvas');
        const MAX_DIM = 1000;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_DIM) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          }
        } else {
          if (height > MAX_DIM) {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Kompres menjadi JPEG berkualitas tajam namun ringan (~100-200 KB)
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.82);
        setFormData((prev) => ({ ...prev, foto: compressedBase64 }));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleCreateProduk = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const res = await api.post('/pasar-online', formData);
      if (res.data.success) {
        alert('Produk jualan Anda berhasil dipublikasikan di Pas-On!');
        setShowAddModal(false);
        setFormData({
          namaProduk: '',
          harga: '',
          deskripsi: '',
          foto: '',
          kategori: 'Makanan & Minuman',
          noHpWa: user?.noHp || '',
          rt: user?.rt || '001',
        });
        fetchProduk();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambahkan produk');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteProduk = async (id, nama) => {
    if (!window.confirm(`Hapus jualan "${nama}" dari Pas-On?`)) return;
    try {
      await api.delete(`/pasar-online/${id}`);
      fetchProduk();
    } catch (err) {
      alert('Gagal menghapus produk');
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
    <div className="pason-page">
      {/* Header Halaman */}
      <div className="page-header">
        <div>
          <h2>🛍️ Pas-On (Pasar Online Warga RT/RW)</h2>
          <p>
            Wadah jual beli dan promosi produk/jasa warga sekitar lingkungan. Langsung transaksi via WhatsApp tanpa perantara.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowAddModal(true)}>
          ➕ Pasang Jualan Baru (Pas-On)
        </button>
      </div>

      {/* Filter & Pencarian */}
      <div className="search-bar-card" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Cari makanan, kue, sembako, jasa..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: '1 1 250px' }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600' }}>Kategori:</label>
          <select
            value={selectedKategori}
            onChange={(e) => setSelectedKategori(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }}
          >
            <option value="all">Semua Kategori</option>
            <option value="Makanan & Minuman">Makanan & Minuman</option>
            <option value="Sembako & Kebutuhan">Sembako & Kebutuhan</option>
            <option value="Pakaian & Fashion">Pakaian & Fashion</option>
            <option value="Jasa & Keahlian">Jasa & Keahlian</option>
            <option value="Lain-lain">Lain-lain</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600' }}>Wilayah RT:</label>
          <select
            value={selectedRt}
            onChange={(e) => setSelectedRt(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }}
          >
            <option value="all">Semua RT</option>
            <option value="001">RT 01</option>
            <option value="002">RT 02</option>
            <option value="003">RT 03</option>
            <option value="004">RT 04</option>
            <option value="005">RT 05</option>
            <option value="006">RT 06</option>
          </select>
        </div>
      </div>

      {/* Modal Tambah Jualan */}
      {showAddModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '550px' }}>
            <h3>➕ Pasang Jualan di Pas-On</h3>
            <p style={{ fontSize: '13px', color: '#666' }}>
              Promosikan dagangan atau keahlian Anda ke sesama warga RT/RW sekitar.
            </p>

            <form onSubmit={handleCreateProduk}>
              <div className="form-group">
                <label>Nama Produk / Jasa *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Nasi Uduk Betawi Spesial / Kue Kering Lebaran"
                  value={formData.namaProduk}
                  onChange={(e) => setFormData({ ...formData, namaProduk: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Harga (Rp) *</label>
                  <input
                    type="number"
                    required
                    placeholder="Contoh: 15000"
                    value={formData.harga}
                    onChange={(e) => setFormData({ ...formData, harga: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Kategori</label>
                  <select
                    value={formData.kategori}
                    onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                  >
                    <option value="Makanan & Minuman">Makanan & Minuman</option>
                    <option value="Sembako & Kebutuhan">Sembako & Kebutuhan</option>
                    <option value="Pakaian & Fashion">Pakaian & Fashion</option>
                    <option value="Jasa & Keahlian">Jasa & Keahlian</option>
                    <option value="Lain-lain">Lain-lain</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Deskripsi Produk / Jasa *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Jelaskan menu, varian rasa, porsi, atau cara pemesanan..."
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Nomor WhatsApp untuk Order *</label>
                  <input
                    type="text"
                    required
                    placeholder="08123456789"
                    value={formData.noHpWa}
                    onChange={(e) => setFormData({ ...formData, noHpWa: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Wilayah RT Anda</label>
                  <select
                    value={formData.rt}
                    onChange={(e) => setFormData({ ...formData, rt: e.target.value })}
                  >
                    <option value="001">RT 01</option>
                    <option value="002">RT 02</option>
                    <option value="003">RT 03</option>
                    <option value="004">RT 04</option>
                    <option value="005">RT 05</option>
                    <option value="006">RT 06</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Upload Gambar / Foto Produk</label>
                <input type="file" accept="image/*" onChange={handleImageUpload} />
                {formData.foto && (
                  <div style={{ marginTop: '8px' }}>
                    <img
                      src={formData.foto}
                      alt="Preview"
                      style={{ height: '80px', borderRadius: '6px', objectFit: 'cover' }}
                    />
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn-primary" disabled={submitLoading}>
                  {submitLoading ? 'Memublikasikan...' : 'Pasang Iklan Sekarang'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grid Katalog Produk */}
      {loading ? (
        <p className="loading-text" style={{ marginTop: '20px' }}>Memuat katalog Pas-On...</p>
      ) : produkList.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: '12px', marginTop: '20px' }}>
          <span style={{ fontSize: '48px' }}>🛍️</span>
          <h3>Belum ada produk jualan di Pas-On</h3>
          <p style={{ color: '#666' }}>Jadilah yang pertama memasang jualan warga di lingkungan RT/RW Anda!</p>
          <button className="btn-primary" onClick={() => setShowAddModal(true)}>
            ➕ Pasang Jualan Sekarang
          </button>
        </div>
      ) : (
        <div className="pason-grid">
          {produkList.map((p) => {
            const cleanPhone = String(p.noHpWa || '').replace(/\D/g, '');
            const waPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.substring(1) : cleanPhone;
            const waText = encodeURIComponent(
              `Halo Kak ${p.namaPenjual}, saya warga RT ${user?.rt || 'sekitar'}, tertarik dengan produk Pas-On: *${p.namaProduk}* seharga ${formatRupiah(p.harga)}. Apakah masih tersedia?`
            );
            const waLink = `https://wa.me/${waPhone}?text=${waText}`;

            const isOwner = p.penjualId === user?.id || isAdminOrRw;

            return (
              <div key={p.id} className="pason-card">
                <div className="pason-img-wrapper">
                  {p.foto ? (
                    <img src={p.foto} alt={p.namaProduk} className="pason-img" />
                  ) : (
                    <span className="pason-no-img">📦</span>
                  )}
                </div>

                <div className="pason-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', background: '#e8f5e9', color: '#2e7d32', padding: '2px 8px', borderRadius: '10px', fontWeight: 'bold' }}>
                      {p.kategori}
                    </span>
                    <span style={{ fontSize: '11px', background: '#e3f2fd', color: '#1565c0', padding: '2px 8px', borderRadius: '10px', fontWeight: 'bold' }}>
                      RT {p.rt}
                    </span>
                  </div>

                  <h3 className="pason-title" style={{ marginTop: '8px' }}>{p.namaProduk}</h3>
                  <div className="pason-price">{formatRupiah(p.harga)}</div>
                  <p className="pason-desc">{p.deskripsi}</p>

                  <div className="pason-seller">
                    👤 <strong>Penjual:</strong> {p.namaPenjual} {p.penjual?.blokRumah ? `(${p.penjual.blokRumah})` : ''}
                  </div>

                  <a href={waLink} target="_blank" rel="noreferrer" className="pason-btn-wa">
                    💬 Pesan via WhatsApp
                  </a>

                  {isOwner && (
                    <div style={{ marginTop: '8px', textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn-danger btn-sm"
                        style={{ fontSize: '11px', padding: '2px 6px' }}
                        onClick={() => handleDeleteProduk(p.id, p.namaProduk)}
                      >
                        🗑️ Hapus Jualan
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PasarOnline;

