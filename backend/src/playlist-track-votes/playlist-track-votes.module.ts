import { Module } from '@nestjs/common';
import { InMemoryVoteRepository } from './repositoies/in-memory-vote.repository.js';
import { PlaylistTrackVotesService } from './playlist-track-votes.service.js';
import { I_VOTE_REPOSITORY } from './repositoies/vote.repository.js';

@Module({
  providers: [
    {
      provide: I_VOTE_REPOSITORY,
      useClass: InMemoryVoteRepository
    },
    PlaylistTrackVotesService
  ]
})
export class PlaylistTrackVotesModule {}
