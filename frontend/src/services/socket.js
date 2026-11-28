import { io } from 'socket.io-client';

// Di mode production, gunakan origin domain saat ini agar terhubung melalui proxy .htaccess
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || (import.meta.env.PROD ? undefined : 'http://localhost:5000');

export const socket = io(SOCKET_URL, {
  autoConnect: true,
  transports: ['websocket', 'polling'],
});
