const ActivityLog = require('../models/ActivityLog');

/**
 * Catat aktivitas perubahan data ke tabel activity_logs
 * @param {object} req Express request object
 * @param {object} data { action, module, recordId, detail }
 */
const logActivity = async (req, { action, module: mod, recordId = null, detail = '' }) => {
  try {
    const user = req?.user;
    const ipAddress = req?.headers?.['x-forwarded-for'] || req?.socket?.remoteAddress || req?.ip || '-';

    await ActivityLog.create({
      userId: user?.id || user?._id || null,
      namaUser: user?.nama || 'Anonim / Sistem',
      role: user?.role || '-',
      rt: user?.rt || '-',
      action: String(action).toUpperCase(),
      module: mod,
      recordId: recordId ? String(recordId) : null,
      detail: typeof detail === 'object' ? JSON.stringify(detail) : String(detail),
      ipAddress: String(ipAddress).replace(/^.*:/, ''), // Bersihkan IPv6 prefix jika ada
    });
  } catch (err) {
    console.error('[LOGGER ERROR] Gagal mencatat log aktivitas:', err.message);
  }
};

module.exports = { logActivity };

