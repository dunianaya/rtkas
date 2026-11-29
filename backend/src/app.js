const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const authRoutes = require('./routes/authRoutes');
const wargaRoutes = require('./routes/wargaRoutes');
const suratRoutes = require('./routes/suratRoutes');
const kasRoutes = require('./routes/kasRoutes');
const galangDanaRoutes = require('./routes/galangDanaRoutes');
const rondaRoutes = require('./routes/rondaRoutes');
const kegiatanRoutes = require('./routes/kegiatanRoutes');
const arisanRoutes = require('./routes/arisanRoutes');
const settingRoutes = require('./routes/settingRoutes');
const roleRoutes = require('./routes/roleRoutes');
const waRoutes = require('./routes/waRoutes');
const suratTemplateRoutes = require('./routes/suratTemplateRoutes');
const logRoutes = require('./routes/logRoutes');
const pasarOnlineRoutes = require('./routes/pasarOnlineRoutes');
const jekOnlineRoutes = require('./routes/jekOnlineRoutes');
const desaRoutes = require('./routes/desaRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Static files (PDFs)
app.use('/storage', express.static(path.join(__dirname, '../storage')));
app.use('/rtkas/storage', express.static(path.join(__dirname, '../storage')));

// API Router (mendukung akses root /api maupun subpath /rtkas/api)
const apiRouter = express.Router();

// Health check endpoint
apiRouter.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'SIM RT/RW API Server is running smoothly',
    timestamp: new Date().toISOString(),
  });
});

// Mounting API routes
apiRouter.use('/auth', authRoutes);
apiRouter.use('/warga', wargaRoutes);
apiRouter.use('/surat', suratRoutes);
apiRouter.use('/kas', kasRoutes);
apiRouter.use('/galang-dana', galangDanaRoutes);
apiRouter.use('/ronda', rondaRoutes);
apiRouter.use('/kegiatan', kegiatanRoutes);
apiRouter.use('/arisan', arisanRoutes);
apiRouter.use('/settings', settingRoutes);
apiRouter.use('/roles', roleRoutes);
apiRouter.use('/wa', waRoutes);
apiRouter.use('/surat-templates', suratTemplateRoutes);
apiRouter.use('/logs', logRoutes);
apiRouter.use('/pasar-online', pasarOnlineRoutes);
apiRouter.use('/jek-online', jekOnlineRoutes);
apiRouter.use('/desa', desaRoutes);

app.use('/api', apiRouter);
app.use('/rtkas/api', apiRouter);

// Pastikan /rtkas (tanpa trailing slash) diarahkan ke /rtkas/ agar relative assets './' tepat
app.use('/rtkas', (req, res, next) => {
  const [pathname, search] = req.originalUrl.split('?');
  if (pathname === '/rtkas') {
    return res.redirect(301, `/rtkas/${search ? `?${search}` : ''}`);
  }
  next();
});

// Static frontend build (jika ada di folder public/)
const publicPath = path.join(__dirname, '../public');
if (fs.existsSync(publicPath)) {
  app.use('/rtkas', express.static(publicPath));
  app.use(express.static(publicPath));

  // Semua route SPA diarahkan ke index.html
  app.get('*', (req, res, next) => {
    if (
      req.path.startsWith('/api') ||
      req.path.startsWith('/rtkas/api') ||
      req.path.startsWith('/storage') ||
      req.path.startsWith('/rtkas/storage')
    ) {
      return next();
    }
    res.sendFile(path.join(publicPath, 'index.html'));
  });
} else {
  // Fallback root endpoint jika public/ belum ada
  app.get('/', (req, res) => {
    res.json({
      status: 'online',
      appName: 'SIM-RT Backend API',
      message: 'Server berjalan. Silakan buka frontend di http://localhost:5173',
    });
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

module.exports = app;
