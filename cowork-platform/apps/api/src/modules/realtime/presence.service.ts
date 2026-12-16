import { Injectable } from '@nestjs/common';
import { PresenceUser } from './realtime.events.js';

type Entry = { name: string, sockets: Set<string> }

@Injectable()
export class PresenceService {
    private readonly boards = new Map<string, Map<string, Entry>>() // boardId -> userId -> abas
    private readonly socketBoards = new Map<string, Set<string>>(); // socketId -> boards

    join(boardId: string, user: PresenceUser, socketId: string): boolean {
        let users = this.boards.get(boardId)
        
        if(!users) {
            users = new Map()
            this.boards.set(boardId, users)
        }

        let entry = users.get(user.id)
        const becameOnline = !entry

        if(!entry) {
            entry = {name: user.name, sockets: new Set()}
            users.set(user.id, entry)
        }
        entry.sockets.add(socketId)

        let joined = this.socketBoards.get(socketId);
        if (!joined) {
        joined = new Set();
        this.socketBoards.set(socketId, joined);
        }

        joined.add(boardId)
        return becameOnline
    }

    leave (boardId: string, socketId: string): boolean {
        this.socketBoards.get(socketId)?.delete(boardId);

        const users = this.boards.get(boardId);
        if (!users) return false;

        for (const [userId, entry] of users) {
            if (!entry.sockets.delete(socketId)) continue;
            
            if (entry.sockets.size > 0) return false; // ainda há outra aba aberta
            users.delete(userId);
            
            if (users.size === 0) this.boards.delete(boardId);
            return true;
        }
        return false;
    }

    leaveAll (socketId: string): string[] {
        const joined = [...(this.socketBoards.get(socketId) ?? [])]
        const changed = joined.filter((boardId) => this.leave(boardId, socketId))
        this.socketBoards.delete(socketId)
        return changed
    }

    removeUser (boardId: string, userId: string): boolean {
        const users = this.boards.get(userId)
        const entry = users?.get(userId)

        if(!users || !entry) return false

        for (const socketId of entry.sockets) this.socketBoards.get(socketId)?.delete(boardId);
        users.delete(userId)
        if (users.size === 0) this.boards.delete(boardId)
        return true
    }

    cleanBoard (boardId: string) {
        const users = this.boards.get(boardId)
        
        if(!users) return 
        for (const entry of users.values()) {
            for (const socketId of entry.sockets) this.socketBoards.get(socketId)?.delete(boardId)
        }

        this.boards.delete(boardId)
    }


    list (boardId: string): PresenceUser[] {
        return [...(this.boards.get(boardId) ?? [])].map(([id, entry]) => ({id, name: entry.name}))
    }
}