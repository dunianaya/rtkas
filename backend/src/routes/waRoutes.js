const express = require('express');
const QRCode = require('qrcode');
const { Op } = require('sequelize');
const { getQRCode, getConnectionStatus, isWABotReady } = require('../config/whatsapp');
const { User } = require('../models');
const { sendBroadcastMessage, formatToWhatsAppId } = require('../services/whatsappService');
const { protect, requireRoles } = require('../middlewares/authMiddleware');
const { logActivity } = require('../utils/activityLogger');
const { decrypt } = require('../utils/cryptoHelper');

const router = express.Router();

/**
 * GET /api/wa/status
 * Cek status koneksi WhatsApp
 */
router.get('/status', (req, res) => {
  const status = getConnectionStatus();
  res.json({
    success: true,
    status,
    ready: isWABotReady(),
    message:
      status === 'open'
        ? 'WhatsApp terhubung dan siap mengirim pesan'
        : status === 'qr'
        ? 'Menunggu scan QR Code. Buka /api/wa/qr untuk scan.'
        : status === 'connecting'
        ? 'Sedang menghubungkan ke WhatsApp...'
        : 'WhatsApp tidak aktif',
  });
});

/**
 * GET /api/wa/qr
 * Tampilkan halaman QR Code untuk di-scan admin
 */
router.get('/qr', async (req, res) => {
  const status = getConnectionStatus();

  if (status === 'open') {
    return res.send(`
      <!DOCTYPE html>
      <html><head><title>WhatsApp - SIM RT/RW</title>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>body{font-family:sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#e8f5e9;text-align:center;}.card{background:#fff;padding:40px;border-radius:16px;box-shadow:0 4px 20px rgba(0,0,0,.1);max-width:400px;}h2{color:#2e7d32;}p{color:#555;}</style>
      </head><body><div class="card">
        <h2>✅ WhatsApp Terhubung!</h2>
        <p>Bot WhatsApp sudah aktif dan siap mengirim pesan darurat Panic Button dan Broadcast.</p>
        <p style="color:#888;font-size:14px;">Halaman ini bisa ditutup.</p>
      </div></body></html>
    `);
  }

  const qr = getQRCode();
  if (qr) {
    try {
      const qrImage = await QRCode.toDataURL(qr, { width: 300, margin: 2 });
      return res.send(`
        <!DOCTYPE html>
        <html><head><title>Scan QR WhatsApp - SIM RT/RW</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta http-equiv="refresh" content="30">
        <style>body{font-family:sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#f5f5f5;text-align:center;}.card{background:#fff;padding:30px;border-radius:16px;box-shadow:0 4px 20px rgba(0,0,0,.1);max-width:400px;}h2{color:#1a73e8;}img{border-radius:8px;margin:20px 0;}p{color:#555;font-size:14px;}.step{text-align:left;margin:15px 0;}.step li{margin:8px 0;}</style>
        </head><body><div class="card">
          <h2>📱 Scan QR Code</h2>
          <img src="${qrImage}" alt="QR Code WhatsApp" />
          <div class="step"><strong>Cara scan:</strong>
            <ol>
              <li>Buka <b>WhatsApp</b> di HP pengurus RT</li>
              <li>Ketuk <b>⋮ Menu</b> → <b>Linked Devices</b></li>
              <li>Ketuk <b>Link a Device</b></li>
              <li>Arahkan kamera ke QR di atas</li>
            </ol>
          </div>
          <p>⏳ Halaman akan refresh otomatis tiap 30 detik...</p>
        </div></body></html>
      `);
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Gagal generate QR image' });
    }
  }

  res.send(`
    <!DOCTYPE html>
    <html><head><title>WhatsApp - SIM RT/RW</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta http-equiv="refresh" content="5">
    <style>body{font-family:sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#fff3e0;text-align:center;}.card{background:#fff;padding:40px;border-radius:16px;box-shadow:0 4px 20px rgba(0,0,0,.1);max-width:400px;}h2{color:#e65100;}</style>
    </head><body><div class="card">
      <h2>⏳ Menunggu...</h2>
      <p>Status: <b>${status}</b></p>
      <p>QR Code sedang disiapkan. Halaman akan refresh otomatis...</p>
    </div></body></html>
  `);
});

/**
 * GET /api/wa/broadcast-links
 * Menghasilkan link broadcast WhatsApp yang difilter per RT
 */
router.get('/broadcast-links', protect, async (req, res) => {
  try {
    const { rt, RT, pesan = '' } = req.query;
    const queryRt = rt || RT;
    const where = { statusAktif: true };

    if (['rt', 'sekretaris'].includes(req.user.role)) {
      where.rt = req.user.rt;
    } else if (['admin', 'rw'].includes(req.user.role)) {
      if (queryRt && queryRt !== 'all' && queryRt !== 'semua') {
        where.rt = queryRt;
      }
    }

    const wargaList = await User.findAll({
      where,
      attributes: ['id', 'nama', 'noHp', 'blokRumah', 'rt', 'rw', 'role'],
      order: [['nama', 'ASC']],
    });

    const encodedPesan = encodeURIComponent(pesan);

    const wargaWithLinks = wargaList
      .map((w) => {
        const rawNoHp = w.noHp || w.getDataValue?.('noHp');
        const decryptedNoHp = rawNoHp ? decrypt(rawNoHp) : '';
        return {
          id: w.id,
          nama: w.nama,
          noHp: decryptedNoHp,
          rt: w.rt,
          blokRumah: w.blokRumah,
        };
      })
      .filter((w) => w.noHp && String(w.noHp).trim() !== '')
      .map((w) => {
        let cleanPhone = String(w.noHp).replace(/\D/g, '');
        if (cleanPhone.startsWith('0')) cleanPhone = '62' + cleanPhone.substring(1);
        else if (cleanPhone.startsWith('8')) cleanPhone = '62' + cleanPhone;
        else if (!cleanPhone.startsWith('62')) cleanPhone = '62' + cleanPhone;

        return {
          ...w,
          waLink: `https://wa.me/${cleanPhone}${pesan ? `?text=${encodedPesan}` : ''}`,
        };
      });

    res.json({
      success: true,
      rtTarget: queryRt || req.user.rt || 'Semua RT',
      totalPenerima: wargaWithLinks.length,
      data: wargaWithLinks,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/wa/broadcast
 * Mengirim broadcast WhatsApp massal via bot Baileys difilter per RT
 */
router.post('/broadcast', protect, requireRoles('admin', 'rw', 'rt'), async (req, res) => {
  try {
    const { rt, RT, pesan } = req.body;
    if (!pesan || String(pesan).trim() === '') {
      return res.status(400).json({ success: false, message: 'Isi pesan broadcast wajib diisi' });
    }

    const queryRt = rt || RT;
    const targetRt = ['admin', 'rw'].includes(req.user.role) ? (queryRt && queryRt !== 'all' ? queryRt : null) : req.user.rt;

    const where = { statusAktif: true };
    if (targetRt) where.rt = targetRt;

    const wargaList = await User.findAll({
      where,
      attributes: ['noHp'],
    });

    const formatCleanPhone = (p) => {
      if (!p) return null;
      const dec = decrypt(p);
      let cleaned = String(dec).replace(/\D/g, '');
      if (cleaned.startsWith('0')) cleaned = '62' + cleaned.substring(1);
      else if (cleaned.startsWith('8')) cleaned = '62' + cleaned;
      else if (!cleaned.startsWith('62')) cleaned = '62' + cleaned;
      return cleaned.length >= 9 ? cleaned : null;
    };

    const phoneList = [
      ...new Set(
        wargaList
          .map((w) => {
            const raw = w.noHp || w.getDataValue?.('noHp');
            return formatCleanPhone(raw);
          })
          .filter(Boolean)
      ),
    ];

    if (phoneList.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada nomor WhatsApp warga yang terdaftar untuk RT ini.',
      });
    }

    // Jalankan blasting di background
    sendBroadcastMessage(pesan, phoneList).catch((err) => {
      console.error('[WA-BROADCAST] Gagal blast pesan:', err.message);
    });

    await logActivity(req, {
      action: 'CREATE',
      module: 'WhatsApp Broadcast',
      recordId: null,
      detail: `Kirim WA broadcast ke ${phoneList.length} warga (RT ${targetRt || 'Semua RT'}). Isi: "${pesan.substring(0, 80)}..."`,
    });

    res.json({
      success: true,
      message: `Pesan broadcast sedang dikirimkan ke ${phoneList.length} nomor warga di ${targetRt ? 'RT ' + targetRt : 'Semua RT'}.`,
      totalTarget: phoneList.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
