/**
 * Konfigurasi WhatsApp menggunakan Baileys
 * 
 * ✅ GRATIS & UNLIMITED (tanpa batasan pesan)
 * ✅ TANPA Puppeteer/Chromium (ringan, ~30MB RAM)
 * ✅ Bisa jalan di shared hosting
 * ✅ Scan QR sekali saja, session tersimpan otomatis
 * 
 * Cara pakai:
 * 1. Set ENABLE_WA_BOT=true di .env
 * 2. Start server → buka https://domainanda.com/api/wa/qr
 * 3. Scan QR dengan HP pengurus RT
 * 4. Selesai! WhatsApp terhubung dan siap blast darurat
 */

const pino = require('pino');
const path = require('path');

let sock = null;
let qrCode = null;
let connectionStatus = 'disconnected'; // 'disconnected' | 'connecting' | 'open' | 'qr'

const AUTH_FOLDER = path.join(__dirname, '../../wa_sessions');

const initWhatsApp = async () => {
  if (process.env.ENABLE_WA_BOT !== 'true') {
    console.log('[WA-BOT] WhatsApp bot dinonaktifkan via .env (ENABLE_WA_BOT != true).');
    console.log('[WA-BOT] Panic Button tetap berfungsi (broadcast real-time), tapi tanpa blast WA.');
    return null;
  }

  try {
    console.log('[WA-BOT] Menginisialisasi Baileys WhatsApp Client...');
    connectionStatus = 'connecting';

    const baileys = await import('@whiskeysockets/baileys');
    const makeWASocket = baileys.default || baileys.makeWASocket;
    const { useMultiFileAuthState, DisconnectReason } = baileys;

    const { state, saveCreds } = await useMultiFileAuthState(AUTH_FOLDER);

    sock = makeWASocket({
      auth: state,
      logger: pino({ level: 'silent' }), // Matikan log verbose Baileys
      syncFullHistory: false, // Hindari sync chat lama agar tidak memicu error Bad MAC
      browser: ['SIM RT/RW', 'Chrome', '1.0.0'],
    });

    // Simpan credentials setiap ada update
    sock.ev.on('creds.update', saveCreds);

    // Handle connection updates
    sock.ev.on('connection.update', (update) => {
      const { connection, lastDisconnect, qr } = update;

      // QR Code tersedia → simpan untuk endpoint /api/wa/qr
      if (qr) {
        qrCode = qr;
        connectionStatus = 'qr';
        console.log('\n======================================================');
        console.log('[WA-BOT] QR Code siap! Scan dengan WhatsApp pengurus RT.');
        console.log('[WA-BOT] Atau buka: https://domainanda.com/api/wa/qr');
        console.log('======================================================\n');
      }

      if (connection === 'close') {
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

        if (shouldReconnect) {
          console.log('[WA-BOT] Koneksi terputus, mencoba reconnect...');
          connectionStatus = 'connecting';
          // Reconnect setelah 5 detik
          setTimeout(() => {
            initWhatsApp().catch((err) => {
              console.error('[WA-BOT] Gagal reconnect:', err.message);
            });
          }, 5000);
        } else {
          console.log('[WA-BOT] WhatsApp logged out. Hapus folder wa_sessions/ lalu restart untuk scan QR baru.');
          connectionStatus = 'disconnected';
          sock = null;
          qrCode = null;
        }
      } else if (connection === 'open') {
        connectionStatus = 'open';
        qrCode = null; // QR tidak diperlukan lagi
        const user = sock.user;
        console.log('[WA-BOT] ✅ WhatsApp TERHUBUNG!');
        console.log(`[WA-BOT] Nomor: ${user?.id?.split(':')[0] || '-'}`);
        console.log('[WA-BOT] Siap mengirim pesan darurat Panic Button.');
      }
    });

    return sock;
  } catch (err) {
    console.error('[WA-BOT] Error saat inisialisasi Baileys:', err.message);
    connectionStatus = 'disconnected';
    return null;
  }
};

const getWASocket = () => sock;
const getQRCode = () => qrCode;
const getConnectionStatus = () => connectionStatus;
const isWABotReady = () => connectionStatus === 'open' && sock !== null;

module.exports = {
  initWhatsApp,
  getWASocket,
  getQRCode,
  getConnectionStatus,
  isWABotReady,
};
