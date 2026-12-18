import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { BoardRoleName } from '../../common/decorators/board-roles.decorator.js';
import { CreateCommentInput } from '@cowork/shared';
import { RealtimeService } from '../realtime/realtime.service.js';
import { CommentsRepository } from './comments.repository.js';

@Injectable()
export class CommentsService {
    constructor (
        private readonly comments: CommentsRepository,
        private readonly realtime: RealtimeService
    ) {}

    async list (taskId: string) {
        const comments = await this.comments.list(taskId)
        if(!comments) throw new NotFoundException('Comments not found')
        return comments 
    }

    async create(boardId: string, taskId: string, authorId: string, input: CreateCommentInput, mutationId?: string) {
        const comment = await this.comments.create({ taskId, authorId, content: input.content });
        this.realtime.emitToBoard(boardId, 'comment.created', comment, mutationId);
        return comment;
    }

    async delete (
        boardId: string, 
        commentId: string, 
        actorId: string, 
        actorRole: BoardRoleName, 
        mutationId?: string
    ) {
        const comment = await this.comments.findById(commentId);
        if (!comment) throw new NotFoundException('Comment not found');

        const isAuthor = comment.authorId !== null && comment.authorId === actorId;
        const canModerate = actorRole === 'owner' || actorRole === 'manager';

        if (!isAuthor && !canModerate) {
            throw new ForbiddenException('Only the author, managers or the owner can delete this comment');
        }

        const deleted = await this.comments.delete(commentId);
        if (!deleted) throw new NotFoundException('Comment not found');
        this.realtime.emitToBoard(boardId, 'comment.deleted', { id: commentId, taskId: comment.taskId }, mutationId);
    }
}