const { Op } = require('sequelize');
const User = require('../models/User');
const { sendPanicBlast } = require('../services/whatsappService');
const { logActivity } = require('../utils/activityLogger');
const { decrypt } = require('../utils/cryptoHelper');

const registerPanicHandler = (io, socket) => {
  socket.on('trigger_panic', async (payload, callback) => {
    try {
      console.log(`[SOCKET] Panic Button dipicu oleh user ID: ${payload?.userId}`);

      let warga = null;
      if (payload?.userId) {
        warga = await User.findByPk(payload.userId, {
          attributes: ['id', 'nama', 'blokRumah', 'noHp', 'rt', 'rw'],
        });
      }

      const kategori = (payload?.kategori || 'lainnya').toLowerCase();

      // Pastikan noHp selalu terdekripsi
      const rawNoHp = warga ? (warga.noHp || warga.getDataValue?.('noHp')) : (payload?.noHp || '-');
      const cleanNoHp = rawNoHp && rawNoHp !== '-' ? decrypt(rawNoHp) : '-';

      const alertData = {
        alertId: `EMG-${Date.now()}`,
        kategori, // 'maling' | 'ambulance' | 'kebakaran' | 'lainnya'
        warga: {
          id: warga?.id || warga?._id || payload?.userId || 'unknown',
          nama: warga?.nama || payload?.nama || 'Warga (Anonim)',
          blokRumah: warga?.blokRumah || payload?.blokRumah || 'Lokasi Belum Terdata',
          rt: warga?.rt || payload?.rt || '-',
          rw: warga?.rw || payload?.rw || '-',
          noHp: cleanNoHp,
        },
        coordinates: payload?.coordinates || null,
        keterangan: payload?.keterangan || `Tombol darurat ${kategori.toUpperCase()} ditekan`,
        timestamp: new Date().toISOString(),
      };

      // 1. BROADCAST KE SEMUA CLIENT TERHUBUNG
      io.emit('panic_alert_broadcast', alertData);
      console.log(`[SOCKET] Broadcast darurat [${kategori.toUpperCase()}] disiarkan ke semua client online`);

      // Log aktivitas SOS
      await logActivity(
        { user: warga || { id: payload?.userId, nama: payload?.nama, role: 'warga', rt: alertData.warga.rt } },
        {
          action: 'SOS',
          module: 'SOS Panic Button',
          recordId: alertData.alertId,
          detail: `Pemicuan alarm darurat: ${kategori.toUpperCase()} oleh ${alertData.warga.nama} (Blok ${alertData.warga.blokRumah}, RT ${alertData.warga.rt})`,
        }
      );

      // 2. ACKNOWLEDGE KE PENGIRIM
      if (typeof callback === 'function') {
        callback({
          success: true,
          message: `Sinyal darurat ${kategori.toUpperCase()} disiarkan ke pengurus RT dan sistem WhatsApp!`,
          data: alertData,
        });
      }

      // 3. BLASTING WHATSAPP (Asynchronous non-blocking)
      setImmediate(async () => {
        try {
          // Targetkan warga di RT yang sama atau pengurus admin/RW
          const targetWarga = await User.findAll({
            where: {
              statusAktif: true,
              [Op.or]: [
                { rt: alertData.warga.rt },
                { role: 'admin' },
                { role: 'rw' },
                { isEmergencyContact: true },
              ],
            },
            attributes: ['id', 'nama', 'noHp', 'role', 'rt'],
          });

          const envTambahan = (process.env.WA_ALERT_EXTRA_NUMBERS || '')
            .split(',')
            .map((n) => n.trim())
            .filter(Boolean);

          const formatCleanPhone = (p) => {
            if (!p) return null;
            const dec = decrypt(p);
            let cleaned = String(dec).replace(/\D/g, '');
            if (cleaned.startsWith('0')) cleaned = '62' + cleaned.substring(1);
            else if (cleaned.startsWith('8')) cleaned = '62' + cleaned;
            else if (!cleaned.startsWith('62')) cleaned = '62' + cleaned;
            return cleaned.length >= 9 ? cleaned : null;
          };

          const rawList = targetWarga
            .map((u) => {
              const val = u.noHp || u.getDataValue?.('noHp');
              return val ? decrypt(val) : null;
            })
            .filter(Boolean)
            .concat(envTambahan);

          // Masukkan juga nomor pelapor jika ada, agar user penguji / warga mendapatkan konfirmasi ke HP-nya
          if (cleanNoHp && cleanNoHp !== '-') {
            rawList.push(cleanNoHp);
          }

          const target = [...new Set(rawList.map(formatCleanPhone).filter(Boolean))];

          console.log(`[WA-BLAST] Daftar nomor tujuan (${target.length} target):`, target);

          if (target.length > 0) {
            const hasil = await sendPanicBlast(
              {
                kategori,
                nama: alertData.warga.nama,
                blokRumah: alertData.warga.blokRumah,
                rt: alertData.warga.rt,
                rw: alertData.warga.rw,
                noHp: alertData.warga.noHp,
                keterangan: alertData.keterangan,
              },
              target
            );
            console.log(`[WA-BLAST] Selesai blasting ke ${target.length} nomor -> status: ${hasil.status}`);
          } else {
            console.warn('[WA-BLAST] Tidak ada nomor target yang valid untuk dikirimi pesan WhatsApp.');
          }
        } catch (waError) {
          console.error('[WA-BLAST] Terjadi error saat blasting WA:', waError.message);
        }
      });
    } catch (err) {
      console.error('[SOCKET] Error saat memproses panic event:', err);
      if (typeof callback === 'function') {
        callback({ success: false, message: 'Gagal memproses sinyal darurat' });
      }
    }
  });
};

module.exports = registerPanicHandler;
