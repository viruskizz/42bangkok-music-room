import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { RoomsModule } from './rooms/rooms.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './users/users.module.js';
import { PlaylistsModule } from './playlists/playlists.module.js';
import { PlaylistTrackVotesModule } from './playlist-track-votes/playlist-track-votes.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env'
    }),
    RoomsModule, AuthModule, UsersModule, PlaylistsModule, PlaylistTrackVotesModule],
  controllers: [AppController, ],
  providers: [AppService, ],
})
export class AppModule {}
