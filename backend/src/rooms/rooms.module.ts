import { Module } from '@nestjs/common';
import { RoomsController } from './rooms.controller.js';
import { RoomsService } from './services/rooms.service.js';
import { TracksModule } from '../tracks/tracks.module.js';
import { Room } from './entities/room.entity.js';
import { RoomMember } from './entities/room-member.entity.js';
import { RoomTrack } from './entities/room-track.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { RoomsMembersService } from './services/rooms-members.service.js';


@Module({
    imports: [
        TypeOrmModule.forFeature([Room, RoomMember, RoomTrack]),
        TracksModule,
        UsersModule
    ],
    controllers: [RoomsController],
    providers: [RoomsService, RoomsMembersService]
})
export class RoomsModule {}
