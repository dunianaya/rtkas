const CryptoJS = require('crypto-js');

// Kunci enkripsi diambil dari .env atau fallback ke secret
const SECRET_KEY = process.env.ENCRYPTION_KEY || process.env.JWT_SECRET || 'rtkas_super_secure_key_2026';

/**
 * Enkripsi teks sensitif menggunakan CryptoJS AES
 */
const encrypt = (plainText) => {
  if (plainText === null || plainText === undefined || plainText === '') return plainText;
  try {
    const stringVal = String(plainText).trim();
    // Jika sudah terenkripsi, jangan dienkripsi ulang
    if (stringVal.startsWith('U2FsdGVkX1')) return stringVal;
    return CryptoJS.AES.encrypt(stringVal, SECRET_KEY).toString();
  } catch (err) {
    console.error('[CRYPTO] Gagal encrypt:', err.message);
    return plainText;
  }
};

/**
 * Dekripsi teks sensitif menggunakan CryptoJS AES
 */
const decrypt = (cipherText) => {
  if (cipherText === null || cipherText === undefined || cipherText === '') return cipherText;
  try {
    const stringVal = String(cipherText).trim();
    // Cek format AES CryptoJS (biasanya diawali "U2FsdGVkX1")
    if (!stringVal.startsWith('U2FsdGVkX1')) {
      return stringVal; // Plain text lama / belum terenkripsi
    }
    const bytes = CryptoJS.AES.decrypt(stringVal, SECRET_KEY);
    const originalText = bytes.toString(CryptoJS.enc.Utf8);
    return originalText || cipherText;
  } catch (err) {
    // Jika gagal decrypt (misal data plain tapi kebetulan match prefix), kembalikan aslinya
    return cipherText;
  }
};

/**
 * Generator NIK Otomatis untuk pendaftaran warga
 * Contoh format: RT04_38140147198
 * @param {string|number} rt Nomor RT (contoh: '04' atau '004' atau '4')
 */
const generateNik = (rt = '001') => {
  const digitsOnly = String(rt).replace(/\D/g, '') || '1';
  const cleanRt = digitsOnly.padStart(2, '0');
  const rtPrefix = `RT${cleanRt}`;
  // 11 digit acak unik berbasis timestamp + random
  const tsPart = Date.now().toString().slice(-6); // 6 digit
  const randPart = Math.floor(10000 + Math.random() * 90000).toString(); // 5 digit
  return `${rtPrefix}_${tsPart}${randPart}`;
};

/**
 * Hash untuk index pencarian (deterministic SHA-256)
 */
const hashIndex = (text) => {
  if (!text) return null;
  return CryptoJS.SHA256(String(text).trim()).toString();
};

module.exports = {
  encrypt,
  decrypt,
  hashIndex,
  generateNik,
};
