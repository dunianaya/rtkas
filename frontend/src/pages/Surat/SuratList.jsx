import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './Surat.css';

const SuratList = () => {
  const { user } = useAuth();
  const isAdminOrRw = ['admin', 'rw'].includes(user?.role);
  const canApprove = ['admin', 'rw', 'rt'].includes(user?.role);

  const [activeSubTab, setActiveSubTab] = useState('permohonan'); // 'permohonan' | 'template'
  const [suratList, setSuratList] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [approvingId, setApprovingId] = useState(null);

  // Form State Pengajuan Surat
  const [jenisSurat, setJenisSurat] = useState('');
  const [keperluan, setKeperluan] = useState('');
  const [keteranganTambahan, setKeteranganTambahan] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Form State Template Surat
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState(null);
  const [templateForm, setTemplateForm] = useState({
    namaSurat: '',
    kodeSurat: 'SK',
    formatNomor: '{NO}/{KODE}/RT{RT}-RW{RW}/{BULAN}/{TAHUN}',
    isiTemplate: '',
    persyaratan: '',
  });

  const fetchSurat = async () => {
    try {
      setLoading(true);
      const res = await api.get('/surat');
      if (res.data.success) {
        setSuratList(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching surat:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      const res = await api.get('/surat-templates');
      if (res.data.success && res.data.data) {
        setTemplates(res.data.data);
        if (res.data.data.length > 0 && !jenisSurat) {
          setJenisSurat(res.data.data[0].namaSurat);
        }
      }
    } catch (err) {
      console.error('Error fetching templates:', err);
    }
  };

  useEffect(() => {
    fetchSurat();
    fetchTemplates();
  }, []);

  const handleCreateSurat = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    setMessage('');
    try {
      const res = await api.post('/surat/request', {
        jenisSurat,
        keperluan,
        keteranganTambahan,
      });

      if (res.data.success) {
        setMessage('Permohonan surat berhasil diajukan!');
        setShowForm(false);
        setKeperluan('');
        setKeteranganTambahan('');
        fetchSurat();
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Gagal mengajukan surat');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleApprove = async (id) => {
    const confirmApprove = window.confirm(
      'Apakah Anda ingin menyetujui surat ini dan men-generate dokumen PDF resmi?'
    );
    if (!confirmApprove) return;

    setApprovingId(id);
    try {
      const res = await api.put(`/surat/${id}/approve`);
      if (res.data.success) {
        alert('✅ Surat berhasil disetujui & Dokumen PDF telah digenerate!');
        fetchSurat();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyetujui surat');
    } finally {
      setApprovingId(null);
    }
  };

  const handleReject = async (id) => {
    const alasan = window.prompt('Masukkan alasan penolakan surat:');
    if (!alasan) return;

    try {
      const res = await api.put(`/surat/${id}/reject`, { catatanPengurus: alasan });
      if (res.data.success) {
        alert('Surat telah ditolak');
        fetchSurat();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menolak surat');
    }
  };

  const handleDownload = (surat) => {
    if (surat.pdfUrl) {
      const url =
        typeof window !== 'undefined' &&
        window.location.pathname.startsWith('/rtkas') &&
        surat.pdfUrl.startsWith('/storage')
          ? `/rtkas${surat.pdfUrl}`
          : surat.pdfUrl;
      window.open(url, '_blank');
    } else {
      alert('File PDF belum tersedia');
    }
  };

  // CRUD Template Surat
  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    try {
      if (editingTemplateId) {
        await api.put(`/surat-templates/${editingTemplateId}`, templateForm);
        alert('Template surat berhasil diperbarui!');
      } else {
        await api.post('/surat-templates', templateForm);
        alert('Template surat baru berhasil ditambahkan!');
      }
      setShowTemplateModal(false);
      setEditingTemplateId(null);
      setTemplateForm({
        namaSurat: '',
        kodeSurat: 'SK',
        formatNomor: '{NO}/{KODE}/RT{RT}-RW{RW}/{BULAN}/{TAHUN}',
        isiTemplate: '',
        persyaratan: '',
      });
      fetchTemplates();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan template');
    }
  };

  const handleEditTemplate = (tmpl) => {
    setEditingTemplateId(tmpl._id || tmpl.id);
    setTemplateForm({
      namaSurat: tmpl.namaSurat,
      kodeSurat: tmpl.kodeSurat,
      formatNomor: tmpl.formatNomor,
      isiTemplate: tmpl.isiTemplate,
      persyaratan: tmpl.persyaratan || '',
    });
    setShowTemplateModal(true);
  };

  const handleDeleteTemplate = async (id, nama) => {
    if (!window.confirm(`Hapus template surat "${nama}"?`)) return;
    try {
      await api.delete(`/surat-templates/${id}`);
      fetchTemplates();
    } catch (err) {
      alert('Gagal menghapus template');
    }
  };

  const selectedTemplateObj = templates.find((t) => t.namaSurat === jenisSurat);

  return (
    <div className="surat-page">
      <div className="page-header">
        <div>
          <h2>Layanan Administrasi & Surat Pengantar RT/RW</h2>
          <p>Pengajuan surat keterangan online warga, persetujuan pengurus, dan kustomisasi template surat.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {canApprove && (
            <div style={{ display: 'flex', background: '#eee', padding: '3px', borderRadius: '8px' }}>
              <button
                type="button"
                className={`btn-sm ${activeSubTab === 'permohonan' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ borderRadius: '6px', padding: '6px 12px' }}
                onClick={() => setActiveSubTab('permohonan')}
              >
                📄 Permohonan Surat
              </button>
              <button
                type="button"
                className={`btn-sm ${activeSubTab === 'template' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ borderRadius: '6px', padding: '6px 12px' }}
                onClick={() => setActiveSubTab('template')}
              >
                ⚙️ Template Surat
              </button>
            </div>
          )}
          {activeSubTab === 'permohonan' && (
            <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? '✖ Tutup Form' : '➕ Ajukan Surat Baru'}
            </button>
          )}
        </div>
      </div>

      {message && <div className="alert-box success">{message}</div>}

      {/* ================= TAB 1: DAFTAR PERMOHONAN SURAT ================= */}
      {activeSubTab === 'permohonan' && (
        <>
          {/* Form Pengajuan Surat Warga */}
          {showForm && (
            <div className="surat-form-card">
              <h3>Formulir Permohonan Surat Pengantar</h3>
              <form onSubmit={handleCreateSurat}>
                <div className="form-group">
                  <label>Jenis Surat Pengantar</label>
                  <select
                    value={jenisSurat}
                    onChange={(e) => setJenisSurat(e.target.value)}
                  >
                    {templates.map((tmpl) => (
                      <option key={tmpl.id} value={tmpl.namaSurat}>
                        {tmpl.namaSurat} ({tmpl.kodeSurat})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Info Syarat Dokumen dari Template */}
                {selectedTemplateObj && selectedTemplateObj.persyaratan && (
                  <div style={{ background: '#e8f5e9', border: '1px solid #c8e6c9', color: '#2e7d32', padding: '8px 12px', borderRadius: '6px', marginBottom: '12px', fontSize: '13px' }}>
                    📎 <strong>Persyaratan Dokumen yang Perlu Disiapkan:</strong><br />
                    {selectedTemplateObj.persyaratan}
                  </div>
                )}

                <div className="form-group">
                  <label>Keperluan Surat *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Mengurus perpanjangan paspor / Melamar pekerjaan"
                    value={keperluan}
                    onChange={(e) => setKeperluan(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Keterangan Tambahan (Opsional)</label>
                  <textarea
                    rows={2}
                    placeholder="Catatan tambahan untuk pengurus RT..."
                    value={keteranganTambahan}
                    onChange={(e) => setKeteranganTambahan(e.target.value)}
                  />
                </div>

                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                    Batal
                  </button>
                  <button type="submit" className="btn-primary" disabled={submitLoading}>
                    {submitLoading ? 'Mengirim...' : 'Kirim Permohonan'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Tabel Surat */}
          <div className="surat-table-card">
            <h3>Riwayat Permohonan Surat</h3>
            {loading ? (
              <p className="loading-text">Memuat permohonan surat...</p>
            ) : suratList.length === 0 ? (
              <p className="empty-text">Belum ada permohonan surat yang diajukan.</p>
            ) : (
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Tgl Pengajuan</th>
                      <th>Pemohon & Wilayah</th>
                      <th>Jenis Surat</th>
                      <th>Keperluan</th>
                      <th>Nomor Surat</th>
                      <th>Status</th>
                      <th>Aksi Dokumen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {suratList.map((item) => (
                      <tr key={item._id || item.id}>
                        <td>{new Date(item.createdAt).toLocaleDateString('id-ID')}</td>
                        <td>
                          <strong>{item.pemohon?.nama || '-'}</strong>
                          <div className="text-sub">
                            RT {item.pemohon?.rt || '-'} | Blok {item.pemohon?.blokRumah}
                          </div>
                        </td>
                        <td><strong>{item.jenisSurat}</strong></td>
                        <td>{item.keperluan}</td>
                        <td>
                          {item.nomorSurat ? (
                            <span className="no-surat-tag">{item.nomorSurat}</span>
                          ) : (
                            <span className="text-muted">- Belum Terbit -</span>
                          )}
                        </td>
                        <td>
                          <span className={`badge badge-${item.status}`}>
                            {item.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons-cell">
                            {canApprove && item.status === 'pending' && (
                              <>
                                <button
                                  className="btn-success btn-sm"
                                  onClick={() => handleApprove(item._id || item.id)}
                                  disabled={approvingId === (item._id || item.id)}
                                >
                                  {approvingId === (item._id || item.id) ? 'Generating...' : '✓ Setujui (PDF)'}
                                </button>
                                <button
                                  className="btn-danger btn-sm"
                                  onClick={() => handleReject(item._id || item.id)}
                                >
                                  ✕ Tolak
                                </button>
                              </>
                            )}

                            {item.status === 'approved' && item.pdfUrl && (
                              <button
                                className="btn-primary btn-sm"
                                onClick={() => handleDownload(item)}
                              >
                                📥 Unduh PDF
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* ================= TAB 2: KELOLA TEMPLATE SURAT ================= */}
      {activeSubTab === 'template' && canApprove && (
        <div className="surat-table-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: 0 }}>Kelola Template Surat Pengantar RT/RW</h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#666' }}>
                Admin dapat menambah jenis surat baru, mengedit format penomoran dan isi surat template dinamis.
              </p>
            </div>
            <button
              className="btn-primary"
              onClick={() => {
                setEditingTemplateId(null);
                setTemplateForm({
                  namaSurat: '',
                  kodeSurat: 'SK',
                  formatNomor: '{NO}/{KODE}/RT{RT}-RW{RW}/{BULAN}/{TAHUN}',
                  isiTemplate: 'Yang bertanda tangan di bawah ini Pengurus RT {RT} / RW {RW}, menerangkan bahwa:\n\nNama: {NAMA}\nNIK: {NIK}\nAlamat: {ALAMAT}\n\nAdalah benar warga kami untuk keperluan: {KEPERLUAN}.',
                  persyaratan: 'Fotokopi KTP, Fotokopi Kartu Keluarga (KK)',
                });
                setShowTemplateModal(true);
              }}
            >
              ➕ Tambah Template Surat Baru
            </button>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Nama Surat</th>
                  <th>Kode</th>
                  <th>Format Penomoran</th>
                  <th>Persyaratan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {templates.map((tmpl) => (
                  <tr key={tmpl.id}>
                    <td><strong>{tmpl.namaSurat}</strong></td>
                    <td><code>{tmpl.kodeSurat}</code></td>
                    <td><small>{tmpl.formatNomor}</small></td>
                    <td><small>{tmpl.persyaratan || '-'}</small></td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn-secondary btn-sm" onClick={() => handleEditTemplate(tmpl)}>
                          ✏️ Edit
                        </button>
                        <button className="btn-danger btn-sm" onClick={() => handleDeleteTemplate(tmpl.id, tmpl.namaSurat)}>
                          🗑️ Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Template Surat */}
      {showTemplateModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <h3>{editingTemplateId ? 'Edit Template Surat' : 'Tambah Template Surat Baru'}</h3>
            <form onSubmit={handleSaveTemplate}>
              <div className="form-row">
                <div className="form-group">
                  <label>Nama Surat *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Surat Pengantar SKCK"
                    value={templateForm.namaSurat}
                    onChange={(e) => setTemplateForm({ ...templateForm, namaSurat: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Kode Singkat Surat *</label>
                  <input
                    type="text"
                    required
                    placeholder="SKCK / SKD / SKU"
                    value={templateForm.kodeSurat}
                    onChange={(e) => setTemplateForm({ ...templateForm, kodeSurat: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Format Penomoran Surat</label>
                <input
                  type="text"
                  required
                  placeholder="{NO}/{KODE}/RT{RT}-RW{RW}/{BULAN}/{TAHUN}"
                  value={templateForm.formatNomor}
                  onChange={(e) => setTemplateForm({ ...templateForm, formatNomor: e.target.value })}
                />
                <small style={{ color: '#777', fontSize: '11px' }}>
                  Placeholder otomatis: <code>{'{NO}'}</code>, <code>{'{KODE}'}</code>, <code>{'{RT}'}</code>, <code>{'{RW}'}</code>, <code>{'{BULAN}'}</code>, <code>{'{TAHUN}'}</code>.
                </small>
              </div>

              <div className="form-group">
                <label>Isi Teks Template Surat *</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Teks isi surat dengan placeholder {NAMA}, {NIK}, {ALAMAT}, {KEPERLUAN}, {RT}, {RW}..."
                  value={templateForm.isiTemplate}
                  onChange={(e) => setTemplateForm({ ...templateForm, isiTemplate: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ccc', fontFamily: 'inherit' }}
                />
              </div>

              <div className="form-group">
                <label>Syarat Dokumen (Panduan untuk Warga)</label>
                <input
                  type="text"
                  placeholder="Contoh: Fotokopi KTP, Fotokopi Kartu Keluarga (KK)"
                  value={templateForm.persyaratan}
                  onChange={(e) => setTemplateForm({ ...templateForm, persyaratan: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowTemplateModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn-primary">
                  Simpan Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuratList;
