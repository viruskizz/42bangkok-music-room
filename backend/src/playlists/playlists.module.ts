import { Module } from '@nestjs/common';
import { PlaylistsService } from './playlists.service.js';
import { I_PLAY_LISTS_REPOSITORY } from './repositories/playlists.repository.js';
import { InMemoryPlaylistsRepository } from './repositories/in-memory-playlists.repository.js';
import { PlaylistsController } from './playlists.controller.js';

@Module({
  providers: [
    PlaylistsService,
    {
      provide: I_PLAY_LISTS_REPOSITORY,
      useClass: InMemoryPlaylistsRepository
    }
  ],
  controllers: [PlaylistsController]
})
export class PlaylistsModule {}
