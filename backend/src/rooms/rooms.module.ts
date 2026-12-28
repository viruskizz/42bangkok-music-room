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
import { RoomsTracksService } from './services/rooms-tracks.service.js';
import { DEFAULT_ROOM_TRACKS_OPTIONS, ROOM_TRACKS_OPTIONS } from './services/rooms-tracks-token.js';


@Module({
  imports: [
    TypeOrmModule.forFeature([Room, RoomMember, RoomTrack]),
    TracksModule,
    UsersModule
  ],
  controllers: [RoomsController],
  providers: [
    RoomsService,
    RoomsMembersService,
    RoomsTracksService,
    {
      provide: ROOM_TRACKS_OPTIONS,
      useValue: DEFAULT_ROOM_TRACKS_OPTIONS
    }
  ]
})
export class RoomsModule { }
