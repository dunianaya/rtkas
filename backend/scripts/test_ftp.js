require('dotenv').config();
const ftp = require('basic-ftp');

async function testFTP() {
  const client = new ftp.Client();
  client.ftp.verbose = true;
  try {
    await client.access({
      host: process.env.FTP_HOST || 'dunianaya.com',
      user: process.env.FTP_USER,
      password: process.env.FTP_PASS,
      port: 21,
    });
    console.log('--- Current Directory Listing ---');
    const list = await client.list();
    for (const item of list) {
      console.log(item.name, item.type === 1 ? '(dir)' : `(${item.size} bytes)`);
    }

    console.log('PWD:', await client.pwd());
  } catch (err) {
    console.error('FTP Error:', err.message);
  } finally {
    client.close();
  }
}

testFTP();
