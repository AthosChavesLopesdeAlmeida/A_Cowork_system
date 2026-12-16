// modules/realtime/realtime.utils.ts
import type { Socket } from 'socket.io';

export interface SocketUser {
  id: string;
  sessionId: string;
  name: string;
}

export function socketUser(client: Socket): SocketUser {
  return client.data.user as SocketUser;
}

// Lê um cookie do header do handshake
export function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key !== name) continue;
    try {
      return decodeURIComponent(rest.join('='));
    } catch {
      return undefined;
    }
  }
  return undefined;
}