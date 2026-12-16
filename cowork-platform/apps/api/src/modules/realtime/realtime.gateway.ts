import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  type OnGatewayConnection,
  type OnGatewayDisconnect,
  type OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { z } from 'zod';
import { SESSION_COOKIE } from '../auth/auth.constants.js';
import type { JwtPayload } from '../auth/auth.types.js';
import { PresenceService } from './presence.service.js';
import { RealtimeAccessRepository } from './realtime-access.repository.js';
import { boardRoom, sessionRoom, userRoom, type JoinAck } from './realtime.events.js';
import { RealtimeService } from './realtime.service.js';
import { readCookie, socketUser } from './realtime.utils.js';

const boardSchema = z.object({ boardId: z.string().uuid() });

@WebSocketGateway({ path: '/ws' })
export class RealtimeGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    private readonly logger = new Logger(RealtimeGateway.name)

    constructor (
        private readonly jwt: JwtService,
        private readonly presence: PresenceService,
        private readonly access: RealtimeAccessRepository,
        private readonly realtime: RealtimeService
    ) {}

    afterInit(server: Server) {
        this.realtime.attach(server)

        server.use((socket, next) => {
            void this.authenticate(socket, next)
        })
    }

    private async authenticate (socket: Socket, next: (error?: Error) => void) {
        try {
            const token = readCookie(socket.handshake.headers.cookie, SESSION_COOKIE)
            if(!token) return next(new Error('Unauthorized'))

            const payload = await this.jwt.verifyAsync<JwtPayload>(token).catch(() => null)
            if(!payload?.jti) return next(new Error('Unauthorized'))

            const session = await this.access.findActiveSessionUser(payload.jti, payload.sub)
            if (!session) return next(new Error('unauthorized'));

            socket.data.user = {id: payload.sub, sessionId: payload.jti, name: session.name}
            next()
        } catch (error) {
            this.logger.error('Error authenticating the socket', error instanceof Error ? error.stack : String(error));
            next(new Error('internal_error'));
        }
    }

    handleConnection(client: Socket) {
        const user = socketUser(client)
        void client.join([userRoom(user.id), sessionRoom(user.sessionId)])
    }

    handleDisconnect(client: Socket) {
        for (const boardId of this.presence.leaveAll(client.id)) this.realtime.broadcastPresence(boardId)
    }

    @SubscribeMessage('board:join')
    async joinBoard(
        @ConnectedSocket() client: Socket,
        @MessageBody() body: unknown
    ): Promise<JoinAck> {
        const parsed = boardSchema.safeParse(body);
        if (!parsed.success) return { ok: false, error: 'invalid_board' };
        const { boardId } = parsed.data;

        const user = socketUser(client);

        // Mesma regra do HTTP: quem não participa recebe "não encontrado"
        const role = await this.access.findRole(boardId, user.id);
        if (!role) return { ok: false, error: 'not_found' };

        await client.join(boardRoom(boardId));
        const becameOnline = this.presence.join(boardId, { id: user.id, name: user.name }, client.id);
        if (becameOnline) this.realtime.broadcastPresence(boardId);

        return { ok: true, role, online: this.presence.list(boardId) };
    }

    @SubscribeMessage('board:leave')
    async leaveBoard(
        @ConnectedSocket() client: Socket, 
        @MessageBody() body: unknown
    ) {
        const parsed = boardSchema.safeParse(body);
        if (!parsed.success) return { ok: false as const };
        const { boardId } = parsed.data;

        await client.leave(boardRoom(boardId));
        if (this.presence.leave(boardId, client.id)) this.realtime.broadcastPresence(boardId);
        return { ok: true as const };
    }
}      
