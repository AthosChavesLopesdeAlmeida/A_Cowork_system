import { Module } from "@nestjs/common";
import { CommentsRepository } from "./comments.repository.js";
import { CommentsService } from "./comments.service.js";
import { CommentsController } from "./comments.controller.js";

@Module({
    controllers: [CommentsController],
    providers: [CommentsRepository, CommentsService],
    exports: []
})

export class CommentsModule {}