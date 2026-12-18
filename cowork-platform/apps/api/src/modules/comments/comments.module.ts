import { Module } from "@nestjs/common";
import { CommentsRepository } from "./comments.repository.js";
import { CommentsService } from "./comments.service.js";
import { CommentsController } from "./comments.controller.js";
import { RealtimeModule } from "../realtime/realtime.module.js";
import { MembersModule } from "../members/members.module.js";

@Module({
    imports: [MembersModule, RealtimeModule],
    controllers: [CommentsController],
    providers: [CommentsRepository, CommentsService]
})

export class CommentsModule {}