import { Module } from '@nestjs/common';
import { TracksService } from './tracks.service.js';
import { TracksController } from './tracks.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Track } from './entities/track.entity.js';
import { UsersModule } from '../users/users.module.js';

@Module({
  imports: [
    UsersModule,
    TypeOrmModule.forFeature([Track])
  ],
  controllers: [TracksController],
  providers: [TracksService],
  exports: [TracksService]
})
export class TracksModule {}
