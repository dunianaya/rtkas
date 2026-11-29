require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');

const app = require('./src/app');
const connectDB = require('./src/config/db');
const { initWhatsApp } = require('./src/config/whatsapp');
const registerPanicHandler = require('./src/sockets/panicSocket');

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

// Inisialisasi Socket.io (mengizinkan akses dari origin proxy Apache/LAN/publik)
const io = new Server(server, {
  cors: {
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

// Setup Socket.io Event Handlers
io.on('connection', (socket) => {
  console.log(`[SOCKET] Client connected: ${socket.id}`);

  // Register panic button real-time listener
  registerPanicHandler(io, socket);

  socket.on('disconnect', () => {
    console.log(`[SOCKET] Client disconnected: ${socket.id}`);
  });
});

// Start Server & Connect Database
const startServer = async () => {
  try {
    await connectDB();

    // Inisialisasi bot WA (async, berjalan di background)
    initWhatsApp().catch((err) => {
      console.error('[WA-BOT] Gagal inisialisasi WhatsApp:', err.message);
    });

    server.listen(PORT, () => {
      console.log(`\n======================================================`);
      console.log(`🚀 SIM RT/RW API Server siap di port: http://localhost:${PORT}`);
      console.log(`📡 Socket.io Real-time Siap melayani Panic Button`);
      console.log(`======================================================\n`);
    });
  } catch (err) {
    console.error('Gagal menjalankan server:', err);
    process.exit(1);
  }
};

startServer();
