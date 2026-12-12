import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { BoardRoleName } from '../../common/decorators/board-roles.decorator.js';
import { CreateCommentInput } from '@cowork/shared';
import { CommentsRepository } from './comments.repository.js';

@Injectable()
export class CommentsService {
    constructor (private readonly comments: CommentsRepository) {}

    async list (taskId: string) {
        const comments = await this.comments.list(taskId)
        if(!comments) throw new NotFoundException('Comments not found')
        return comments 
    }

    async create (
        taskId: string,
        authorId: string,
        input: CreateCommentInput
    ) {
        return this.comments.create(
            authorId,
            taskId,
            {
                content: input.content
            }
        )
    }

    async delete (
        commentId: string, 
        actorId: string, 
        actorRole: BoardRoleName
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
    }
}