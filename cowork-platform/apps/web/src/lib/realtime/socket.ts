// lib/realtime/socket.ts
import { io, type Socket } from 'socket.io-client';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

let socket: Socket | null = null;

// Uma conexão por aba. Ela só abre quando o provider do board chama connect().
export function getSocket(): Socket {
  if (!socket) {
    socket = io(API_URL, {
      path: '/ws', // o mesmo path do @WebSocketGateway
      withCredentials: true, // envia o cookie de sessão no handshake
      autoConnect: false,
    });
  }
  return socket;
}