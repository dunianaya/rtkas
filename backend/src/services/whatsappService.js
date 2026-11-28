const { getWASocket, isWABotReady } = require('../config/whatsapp');
const { decrypt } = require('../utils/cryptoHelper');

// Format nomor lokal (08xxx / 628xxx) menjadi JID WhatsApp (628xxx@s.whatsapp.net)
const formatToWhatsAppId = (phone) => {
  if (!phone) return null;
  // Dekripsi jika nomor dalam bentuk terenkripsi CryptoJS AES
  const decPhone = decrypt(phone);
  let cleaned = String(decPhone).replace(/\D/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.substring(1);
  } else if (cleaned.startsWith('8')) {
    cleaned = '62' + cleaned;
  } else if (!cleaned.startsWith('62')) {
    cleaned = '62' + cleaned;
  }

  // Nomor HP Indonesia minimal ~9-10 digit (misal: 62812345678)
  if (cleaned.length < 9) {
    console.warn(`[WA-ID] Nomor telepon "${phone}" (setelah clean: "${cleaned}") tidak valid!`);
    return null;
  }

  return `${cleaned}@s.whatsapp.net`;
};

/**
 * Kirim pesan WhatsApp via Baileys
 * Gratis & unlimited — langsung konek ke WhatsApp tanpa browser
 */
const sendMessage = async (phone, message) => {
  const sock = getWASocket();
  if (!sock) {
    throw new Error('WhatsApp socket belum terhubung');
  }

  const jid = formatToWhatsAppId(phone);
  if (!jid) {
    throw new Error(`Format nomor WhatsApp tidak valid: ${phone}`);
  }

  const result = await sock.sendMessage(jid, { text: message });
  return result;
};

const CATEGORY_HEADERS = {
  maling: '🚨 *PERINGATAN DARURAT: TINDAK KEJAHATAN / MALING!* 🚨',
  ambulance: '🚑 *PERINGATAN DARURAT: KONDISI MEDIS / BUTUH AMBULANCE!* 🚑',
  kebakaran: '🚒 *PERINGATAN DARURAT: BAHAYA KEBAKARAN!* 🚒',
  lainnya: '⚠️ *PERINGATAN DARURAT LINGKUNGAN RT/RW (PANIC BUTTON)* ⚠️',
};

const sendPanicBlast = async (dataWarga, phoneList) => {
  const ready = isWABotReady();
  const timestamp = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
  const kategori = (dataWarga.kategori || 'lainnya').toLowerCase();
  const headerPesan = CATEGORY_HEADERS[kategori] || CATEGORY_HEADERS.lainnya;
  const cleanNoHp = dataWarga.noHp && dataWarga.noHp !== '-' ? decrypt(dataWarga.noHp) : '-';

  const pesan =
`${headerPesan}
====================================
Ada warga yang menekan tombol darurat dan butuh pertolongan segera!

*Kategori:* ${kategori.toUpperCase()}
*Nama Warga:* ${dataWarga.nama}
*Alamat / Blok:* ${dataWarga.blokRumah}
*RT / RW:* RT ${dataWarga.rt || '-'} / RW ${dataWarga.rw || '-'}
*No. WhatsApp:* ${cleanNoHp}
*Waktu:* ${timestamp}
${dataWarga.keterangan ? `*Keterangan:* ${dataWarga.keterangan}\n` : ''}====================================
*Mohon Pengurus RT, Petugas Ronda/Satpam, dan warga terdekat segera menuju ke lokasi!*`;

  // Jika WA bot tidak aktif -> mode simulasi (log ke console)
  if (!ready) {
    console.warn('[WA-BLAST] WhatsApp belum terhubung. Simulasi pengiriman pesan:');
    console.log(pesan);
    console.log(`[WA-BLAST] Target nomor: ${phoneList.join(', ')}`);
    return {
      status: 'simulated',
      message: 'WhatsApp belum terhubung, pesan dicatat di log server.',
    };
  }

  // Kirim pesan ke semua nomor target via Baileys
  const results = [];
  for (const phone of phoneList) {
    try {
      await sendMessage(phone, pesan);
      results.push({ phone, status: 'sent' });
      console.log(`[WA-BLAST] Terkirim ke: ${phone}`);
    } catch (err) {
      console.error(`[WA-BLAST] Gagal kirim ke ${phone}:`, err.message);
      results.push({ phone, status: 'failed', error: err.message });
    }

    // Delay 1.5 detik antar pesan agar tidak kena rate limit WhatsApp
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }

  return { status: 'sent', results };
};

const sendBroadcastMessage = async (pesan, phoneList) => {
  const ready = isWABotReady();

  if (!ready) {
    console.warn('[WA-BROADCAST] WhatsApp belum terhubung. Simulasi broadcast:');
    console.log(pesan);
    return {
      status: 'simulated',
      message: 'WhatsApp belum terhubung, pesan dicatat di log server.',
    };
  }

  const results = [];
  for (const phone of phoneList) {
    try {
      await sendMessage(phone, pesan);
      results.push({ phone, status: 'sent' });
    } catch (err) {
      results.push({ phone, status: 'failed', error: err.message });
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }

  return { status: 'sent', results };
};

module.exports = { sendPanicBlast, sendBroadcastMessage, formatToWhatsAppId, sendMessage };
