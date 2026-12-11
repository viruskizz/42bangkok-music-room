import { Module } from '@nestjs/common';
import { PlaylistsService } from './playlists.service.js';

@Module({
  providers: [PlaylistsService]
})
export class PlaylistsModule {}
