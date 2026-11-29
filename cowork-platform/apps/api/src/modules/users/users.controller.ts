// import { Controller, Get, NotFoundException } from '@nestjs/common';
// import type { users } from '@cowork/db';
// import { UsersService } from './users.service.js';
// import { CurrentUser, type AuthUser } from '../../common/decorators/current-user.decorator.js';


// type User = typeof users.$inferSelect;

// @Controller('me')
// export class UsersController {
//     constructor(private readonly UsersSerivce: UsersService) {}
    
//     @Get()
//     async me (@CurrentUser current: AuthUser) {
//         const user = this.UsersSerivce.findById(current.id)
//         if (!user) throw new NotFoundException()
//         return this.UsersSerivce.toPublic(user)
//     }

// }