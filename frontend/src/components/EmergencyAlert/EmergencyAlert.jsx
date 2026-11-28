import React, { useState, useEffect } from 'react';
import { socket } from '../../services/socket';
import './EmergencyAlert.css';

const CATEGORY_MAP = {
  maling: { label: 'MALING / KEJAHATAN', icon: '🚨', color: '#d32f2f' },
  ambulance: { label: 'AMBULANCE / DARURAT MEDIS', icon: '🚑', color: '#1976d2' },
  kebakaran: { label: 'BAHAYA KEBAKARAN', icon: '🚒', color: '#f57c00' },
  lainnya: { label: 'DARURAT LINGKUNGAN', icon: '⚠️', color: '#7b1fa2' },
};

const EmergencyAlert = () => {
  const [activeAlert, setActiveAlert] = useState(null);

  useEffect(() => {
    const handlePanicAlert = (data) => {
      console.warn('DARURAT DITERIMA DARI SERVER:', data);
      setActiveAlert(data);
    };

    socket.on('panic_alert_broadcast', handlePanicAlert);

    return () => {
      socket.off('panic_alert_broadcast', handlePanicAlert);
    };
  }, []);

  if (!activeAlert) return null;

  const cat = CATEGORY_MAP[activeAlert.kategori?.toLowerCase()] || CATEGORY_MAP.lainnya;

  return (
    <div className="emergency-banner-overlay">
      <div className="emergency-banner-card">
        <div className="emergency-header" style={{ borderBottom: `3px solid ${cat.color}` }}>
          <div className="emergency-icon-flash">{cat.icon}</div>
          <div>
            <div style={{ display: 'inline-block', background: cat.color, color: '#fff', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>
              {cat.label}
            </div>
            <h3 className="emergency-title">PERINGATAN DARURAT WARGA (SOS)</h3>
            <span className="emergency-time">
              Waktu: {new Date(activeAlert.timestamp).toLocaleTimeString('id-ID')} WIB
            </span>
          </div>
        </div>

        <div className="emergency-content">
          <div className="emergency-field">
            <span className="label">Nama Warga:</span>
            <span className="value strong">{activeAlert.warga?.nama || 'Anonim'}</span>
          </div>
          <div className="emergency-field">
            <span className="label">Wilayah:</span>
            <span className="value strong">RT {activeAlert.warga?.rt || '-'} / RW {activeAlert.warga?.rw || '-'}</span>
          </div>
          <div className="emergency-field">
            <span className="label">Lokasi / Blok Rumah:</span>
            <span className="value highlight">{activeAlert.warga?.blokRumah || '-'}</span>
          </div>
          {activeAlert.warga?.noHp && activeAlert.warga?.noHp !== '-' && (
            <div className="emergency-field">
              <span className="label">Nomor WhatsApp:</span>
              <span className="value">
                <a
                  href={`https://wa.me/${(() => {
                    let clean = String(activeAlert.warga?.noHp || '').replace(/\D/g, '');
                    if (clean.startsWith('0')) clean = '62' + clean.slice(1);
                    else if (clean.startsWith('8')) clean = '62' + clean;
                    else if (!clean.startsWith('62')) clean = '62' + clean;
                    return clean;
                  })()}`}
                  target="_blank"
                  rel="noreferrer"
                  className="wa-link"
                >
                  💬 Hubungi {activeAlert.warga?.noHp.startsWith('U2FsdGVkX1') ? 'WhatsApp' : activeAlert.warga?.noHp}
                </a>
              </span>
            </div>
          )}
          {activeAlert.coordinates && (
            <div className="emergency-field">
              <span className="label">Koordinat GPS:</span>
              <span className="value">
                <a
                  href={`https://maps.google.com/?q=${activeAlert.coordinates.lat},${activeAlert.coordinates.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="gps-link"
                >
                  📍 Lihat di Google Maps
                </a>
              </span>
            </div>
          )}
          <div className="emergency-field">
            <span className="label">Keterangan:</span>
            <span className="value italic">"{activeAlert.keterangan}"</span>
          </div>
        </div>

        <div className="emergency-actions">
          <button className="btn-dismiss" onClick={() => setActiveAlert(null)}>
            Tutup Peringatan
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmergencyAlert;
