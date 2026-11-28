require('dotenv').config();
const ftp = require('basic-ftp');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

async function deploy() {
  console.log('\n======================================================');
  console.log('🚀 RTKAS AUTO-DEPLOY KE CPANEL RUMAHWEB');
  console.log('======================================================\n');

  const host = process.env.FTP_HOST || 'dunianaya.com';
  const user = process.env.FTP_USER || 'wwwg2962';
  const password = process.env.FTP_PASS || process.env.FTP_PASSWORD;
  const remoteDir = process.env.FTP_REMOTE_DIR || '/rtkas-app';

  if (!password) {
    console.error('❌ ERROR: Password FTP belum diset di file backend/.env!');
    console.error('👉 Tambahkan baris berikut di backend/.env:');
    console.error('   FTP_PASS=password_cpanel_anda\n');
    process.exit(1);
  }

  // 1. Build frontend jika ada perubahan (default: selalu build)
  const skipBuild = process.argv.includes('--no-build');
  const frontendDir = path.join(__dirname, '../../frontend');
  const distDir = path.join(frontendDir, 'dist');
  const publicDir = path.join(__dirname, '../public');

  if (!skipBuild) {
    console.log('📦 Melakukan build frontend React...');
    try {
      const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
      execSync(`${npmCmd} run build`, { cwd: frontendDir, stdio: 'inherit', shell: true });
      console.log('📋 Menyalin hasil build ke backend/public...');
      if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
      fs.cpSync(distDir, publicDir, { recursive: true, force: true });
      console.log('✅ Build frontend selesai!\n');
    } catch (err) {
      console.error('❌ Gagal build frontend:', err.message);
      process.exit(1);
    }
  }

  // 2. Koneksi ke server FTP
  const client = new ftp.Client();
  client.ftp.verbose = false;

  try {
    console.log(`🔌 Menghubungkan ke FTP ${host} (User: ${user})...`);
    await client.access({
      host,
      user,
      password,
      secure: false, // Standard FTP cPanel
      port: 21,
    });
    console.log('✅ Terhubung ke FTP Server!\n');

    // 3. Pastikan remote directory ada
    console.log(`📁 Menuju folder remote: ${remoteDir}...`);
    await client.ensureDir(remoteDir);

    // 4. Upload backend/server.js
    console.log('⬆️  Mengunggah server.js...');
    await client.uploadFrom(path.join(__dirname, '../server.js'), `${remoteDir}/server.js`);

    // 5. Upload backend/package.json
    console.log('⬆️  Mengunggah package.json...');
    await client.uploadFrom(path.join(__dirname, '../package.json'), `${remoteDir}/package.json`);

    // 6. Upload backend/src/
    console.log('⬆️  Mensinkronkan folder src/ (logic backend & database)...');
    await client.uploadFromDir(path.join(__dirname, '../src'), `${remoteDir}/src`);

    // 7. Upload backend/public/ (jika ada)
    if (fs.existsSync(publicDir)) {
      console.log('⬆️  Mensinkronkan folder public/ (tampilan web frontend)...');
      await client.uploadFromDir(publicDir, `${remoteDir}/public`);
    }

    console.log('\n======================================================');
    console.log('🎉 DEPLOY BERHASIL!');
    console.log(`🌐 Cek website di: https://rt.dunianaya.com`);
    console.log('💡 Tips: Jika ada perubahan logic backend, klik RESTART pada Node.js App di cPanel.');
    console.log('======================================================\n');
  } catch (err) {
    console.error('\n❌ [FTP ERROR] Gagal melakukan deploy:', err.message);
    if (err.message.includes('530') || err.message.includes('Login authentication failed')) {
      console.error('👉 Password FTP / cPanel di .env salah.');
    }
    process.exit(1);
  } finally {
    client.close();
  }
}

deploy();
