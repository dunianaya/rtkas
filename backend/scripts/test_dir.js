require('dotenv').config();
const ftp = require('basic-ftp');

async function testDir() {
  const client = new ftp.Client();
  try {
    await client.access({
      host: process.env.FTP_HOST || 'dunianaya.com',
      user: process.env.FTP_USER,
      password: process.env.FTP_PASS,
      port: 21,
    });
    console.log('--- Checking /rtkas-app ---');
    try {
      const list = await client.list('/rtkas-app');
      for (const item of list) {
        console.log(item.name, item.type === 1 ? '(dir)' : `(${item.size} bytes)`);
      }
    } catch(e) {
      console.log('Error listing /rtkas-app:', e.message);
    }

    console.log('\n--- Checking /public_html/rt.dunianaya.com ---');
    try {
      const list2 = await client.list('/public_html/rt.dunianaya.com');
      for (const item of list2) {
        console.log(item.name, item.type === 1 ? '(dir)' : `(${item.size} bytes)`);
      }
    } catch(e) {
      console.log('Error listing /public_html/rt.dunianaya.com:', e.message);
    }
  } catch (err) {
    console.error('FTP Error:', err.message);
  } finally {
    client.close();
  }
}

testDir();
