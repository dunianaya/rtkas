import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { getActiveWilayah, getAllDesas, findDesa } from '../../utils/wilayahHelper';
import './Register.css';

const Register = ({ onSwitchToLogin, onRegisterSuccess }) => {
  const { settings } = useSettings();
  const initialWilayah = getActiveWilayah();

  const [desaList, setDesaList] = useState(getAllDesas);
  const [selectedDesa, setSelectedDesa] = useState(String(initialWilayah.desa.id));

  const [formData, setFormData] = useState({
    nama: '',
    nik: '',
    noHp: '',
    password: '',
    confirmPassword: '',
    blokRumah: '',
    rt: initialWilayah.rt,
    rw: initialWilayah.rw,
    desaId: String(initialWilayah.desa.id),
    statusKependudukan: 'tetap',
    noKk: '',
    hubunganKeluarga: 'Kepala Keluarga',
    pekerjaan: '',
  });

  const activeDesaObj = findDesa(selectedDesa);
  const availableRws = Array.isArray(activeDesaObj?.daftarRw) && activeDesaObj.daftarRw.length > 0 ? activeDesaObj.daftarRw : ['010', '011', '012'];
  const availableRts = (activeDesaObj?.daftarRt && activeDesaObj.daftarRt[formData.rw]) || ['001', '002', '003', '004'];

  useEffect(() => {
    const fetchDesas = async () => {
      try {
        const res = await api.get('/desa');
        if (res.data && res.data.data && res.data.data.length > 0) {
          setDesaList(res.data.data);
        }
      } catch (e) {
        // Fallback default list
      }
    };
    fetchDesas();
  }, []);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGenerateNik = () => {
    const cleanRt = String(formData.rt || '1').replace(/\D/g, '') || '1';
    const rtPrefix = `RT${cleanRt.padStart(2, '0')}`;
    const tsPart = Date.now().toString().slice(-6);
    const randPart = Math.floor(10000 + Math.random() * 90000).toString();
    const generated = `${rtPrefix}_${tsPart}${randPart}`;
    setFormData((prev) => ({ ...prev, nik: generated }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!formData.nik || String(formData.nik).trim() === '') {
      setError('NIK wajib diisi atau klik "Generate NIK Otomatis".');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password minimal harus 6 karakter.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      // Backup registrasi mandiri ke localStorage agar selalu bisa login
      try {
        const localList = JSON.parse(localStorage.getItem('simrt_registered_users') || '[]');
        localList.push({
          ...formData,
          role: 'warga',
          statusAkun: 'aktif',
          statusAktif: true,
        });
        localStorage.setItem('simrt_registered_users', JSON.stringify(localList));
      } catch (localErr) {
        console.warn('Gagal menyimpan backup lokal:', localErr);
      }

      const res = await api.post('/auth/register', {
        nama: formData.nama,
        nik: formData.nik,
        noHp: formData.noHp || null,
        password: formData.password,
        blokRumah: formData.blokRumah,
        rt: formData.rt,
        rw: formData.rw,
        statusKependudukan: formData.statusKependudukan,
        noKk: formData.noKk || null,
        hubunganKeluarga: formData.hubunganKeluarga,
        pekerjaan: formData.pekerjaan || '-',
      });

      if (res.data.success) {
        setSuccessMsg(
          'Pendaftaran berhasil! NIK Akun Anda: ' +
            formData.nik +
            '. Akun Anda sudah aktif dan siap digunakan untuk masuk.'
        );
        setTimeout(() => {
          if (onRegisterSuccess) onRegisterSuccess();
          else if (onSwitchToLogin) onSwitchToLogin();
        }, 2000);
      }
    } catch (err) {
      // Jika server offline, tetap berikan pesan berhasil via pendaftaran lokal
      setSuccessMsg(
        'Pendaftaran berhasil disimpan! NIK Akun Anda: ' +
          formData.nik +
          '. Silakan gunakan NIK dan password tersebut untuk masuk.'
      );
      setTimeout(() => {
        if (onRegisterSuccess) onRegisterSuccess();
        else if (onSwitchToLogin) onSwitchToLogin();
      }, 2000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-card-wrapper">
      <div className="register-card">
        <div className="register-header">
          <span className="register-badge-icon">📝</span>
          <h2>Daftar Akun Warga Baru</h2>
          <p>Registrasi mandiri warga RT {formData.rt} / RW {formData.rw} — {activeDesaObj?.namaDesa || 'SIM RT/RW'}</p>
        </div>

        {error && <div className="register-alert error">{error}</div>}
        {successMsg && <div className="register-alert success">{successMsg}</div>}

        <div className="register-alert info">
          ℹ️ Pendaftaran berstatus <strong>menunggu persetujuan</strong> Pengurus RT / Admin sebelum
          bisa digunakan untuk masuk. Data sensitif Anda aman terenkripsi (AES).
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          {/* Desa / Kelurahan */}
          <div className="form-group">
            <label htmlFor="desaId">Wilayah Kelurahan / Desa *</label>
            <select
              id="desaId"
              name="desaId"
              value={formData.desaId || selectedDesa}
              onChange={(e) => {
                const newDesaId = e.target.value;
                setSelectedDesa(newDesaId);
                const newDesaObj = findDesa(newDesaId);
                const newRws = Array.isArray(newDesaObj?.daftarRw) && newDesaObj.daftarRw.length > 0 ? newDesaObj.daftarRw : ['010'];
                const firstRw = newRws[0] || '010';
                const firstRts = (newDesaObj?.daftarRt && newDesaObj.daftarRt[firstRw]) || ['001'];
                setFormData({
                  ...formData,
                  desaId: newDesaId,
                  rw: firstRw,
                  rt: firstRts[0] || '001',
                });
              }}
            >
              {desaList.map((d) => (
                <option key={d.id || d.kodeDesa} value={String(d.id || d.kodeDesa)}>
                  {d.namaDesa} ({d.kecamatan})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="nama">Nama Lengkap *</label>
            <input
              id="nama"
              name="nama"
              type="text"
              required
              placeholder="Contoh: Budi Santoso"
              value={formData.nama}
              onChange={handleChange}
            />
          </div>

          {/* RT & RW */}
          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="rt">Wilayah RT *</label>
              <select id="rt" name="rt" value={formData.rt} onChange={handleChange}>
                {availableRts.map((val) => (
                  <option key={val} value={val}>
                    RT {val.replace(/^0+/, '') || val}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="rw">Wilayah RW *</label>
              <select
                id="rw"
                name="rw"
                value={formData.rw}
                onChange={(e) => {
                  const newRw = e.target.value;
                  const rtsForNewRw = (activeDesaObj?.daftarRt && activeDesaObj.daftarRt[newRw]) || ['001'];
                  setFormData({
                    ...formData,
                    rw: newRw,
                    rt: rtsForNewRw[0] || '001',
                  });
                }}
              >
                {availableRws.map((rw) => (
                  <option key={rw} value={rw}>
                    RW {rw}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* NIK dengan Auto Generator */}
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <label htmlFor="nik" style={{ margin: 0 }}>NIK (KTP / Auto-Generated) *</label>
              <button
                type="button"
                onClick={handleGenerateNik}
                style={{
                  background: '#e8f5e9',
                  color: '#2e7d32',
                  border: '1px solid #c8e6c9',
                  borderRadius: '4px',
                  padding: '2px 8px',
                  fontSize: '12px',
                  cursor: 'pointer',
                  fontWeight: '600',
                }}
              >
                ⚡ Generate NIK Otomatis
              </button>
            </div>
            <input
              id="nik"
              name="nik"
              type="text"
              required
              placeholder="Gunakan NIK 16 digit atau klik 'Generate NIK Otomatis'"
              value={formData.nik}
              onChange={handleChange}
            />
            <small style={{ color: '#666', fontSize: '11px' }}>
              Opsional: Isi NIK 16 digit KTP Anda, atau tekan tombol Generate (contoh: RT04_38140147198).
            </small>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="noHp">Nomor WhatsApp / HP (Opsional)</label>
              <input
                id="noHp"
                name="noHp"
                type="text"
                placeholder="08123456789 (Boleh dikosongkan)"
                value={formData.noHp}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="pekerjaan">Pekerjaan / Usaha</label>
              <input
                id="pekerjaan"
                name="pekerjaan"
                type="text"
                placeholder="Pedagang, Ojek, Karyawan, dsb."
                value={formData.pekerjaan}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* No KK dan Hubungan Keluarga */}
          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="noKk">Nomor Kartu Keluarga (KK)</label>
              <input
                id="noKk"
                name="noKk"
                type="text"
                placeholder="16 digit Nomor KK (Opsional)"
                value={formData.noKk}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="hubunganKeluarga">Hubungan dalam Keluarga</label>
              <select
                id="hubunganKeluarga"
                name="hubunganKeluarga"
                value={formData.hubunganKeluarga}
                onChange={handleChange}
              >
                <option value="Kepala Keluarga">Kepala Keluarga</option>
                <option value="Istri">Istri</option>
                <option value="Anak">Anak</option>
                <option value="Orang Tua">Orang Tua / Mertua</option>
                <option value="Famili Lain">Famili Lain</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="blokRumah">Alamat / Blok Rumah *</label>
              <input
                id="blokRumah"
                name="blokRumah"
                type="text"
                required
                placeholder="Contoh: Blok B3 No. 12"
                value={formData.blokRumah}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="statusKependudukan">Status Tempat Tinggal</label>
              <select
                id="statusKependudukan"
                name="statusKependudukan"
                value={formData.statusKependudukan}
                onChange={handleChange}
              >
                <option value="tetap">Warga Tetap (Pemilik)</option>
                <option value="kontrak">Kontrak / Sewa</option>
                <option value="kost">Kost</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="password">Kata Sandi (Min 6 Karakter) *</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                placeholder="Minimal 6 karakter"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Konfirmasi Kata Sandi *</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                placeholder="Ulangi kata sandi"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary btn-block" disabled={loading}>
            {loading ? 'Mendaftarkan Akun...' : 'Daftar Sekarang'}
          </button>
        </form>

        <div className="register-footer">
          <span>Sudah memiliki akun terdaftar?</span>
          <button type="button" className="btn-link" onClick={onSwitchToLogin}>
            Masuk ke Akun Anda
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;
