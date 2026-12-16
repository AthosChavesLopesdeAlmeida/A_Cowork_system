import { Injectable, Logger } from '@nestjs/common';
import type { Server } from 'socket.io';
import { PresenceService } from './presence.service.js';
import {
  boardRoom,
  sessionRoom,
  userRoom,
  type BoardEventMap,
  type BoardEventName,
} from './realtime.events.js';

@Injectable()
export class RealtimeService {
    private readonly logger = new Logger(RealtimeService.name)
    private server: Server | null = null 

    constructor(private readonly presence: PresenceService) {}

    attach(server: Server) {
        this.server = server
    }

    emitToBoard<E extends BoardEventName>(
        boardId: string,
        event: E,
        data: BoardEventMap[E],
        mutationId?: string
    ) {
        this.safely(() => {
            this.server?.to(boardRoom(boardId)).emit(event, { boardId, mutationId: mutationId ?? null, data });
        })
    }

    broadcastPresence(boardId: string) {
        this.emitToBoard(boardId, 'presence.update', {users: this.presence.list(boardId)})
    }

    removeUserFromBoard(boardId: string, userId: string) {
        this.safely(() => {
            this.server?.in(userRoom(userId)).socketsLeave(boardRoom(boardId))
            if (this.presence.removeUser(boardId, userId)) this.broadcastPresence(boardId)
        })
    }

    closeBoard(boardId: string) {
        this.safely(() => {
            this.server?.in(boardRoom(boardId)).socketsLeave(boardRoom(boardId))
            this.presence.cleanBoard(boardId)
        })
    }

    disconnectSession(sessionId: string) {
        this.safely(() => this.server?.in(sessionRoom(sessionId)).disconnectSockets(true))
    }

    disconnectUser(userId: string) {
        this.safely(() => this.server?.in(userRoom(userId)).disconnectSockets(true))
    }

    private safely (action: () => void) {
        try {
            action()
        } catch (error) {
            this.logger.error('Fail emmiting real-time event', error instanceof Error)
        }
    }
}