import { Module } from '@nestjs/common';
import { RoomsController } from './rooms.controller.js';
import { RoomsService } from './rooms.service.js';
import { InMemoryRoomsRepository } from './repositories/in-memory-rooms.repository.js';
import { I_ROOMS_REPOSITORY } from './repositories/rooms.repository.js';

@Module({
    controllers: [RoomsController],
    providers: [
        RoomsService,
        {
            provide: I_ROOMS_REPOSITORY,
            useClass: InMemoryRoomsRepository
        }
    ]
})
export class RoomsModule {}
