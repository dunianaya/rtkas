import { io } from 'socket.io-client';

// Di mode production, gunakan origin domain saat ini agar terhubung melalui proxy Apache/subpath
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || (import.meta.env.PROD ? undefined : 'http://localhost:5003');
const socketPath =
  typeof window !== 'undefined' && window.location.pathname.startsWith('/rtkas')
    ? '/rtkas/socket.io'
    : '/socket.io';

export const socket = io(SOCKET_URL, {
  path: socketPath,
  autoConnect: true,
  transports: ['websocket', 'polling'],
});
