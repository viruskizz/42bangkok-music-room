import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { I_VOTE_REPOSITORY, type IVoteRepository } from './repositoies/vote.repository.js';
import { VoteResponseDto } from './dto/vote-response.dto.js';
import { VoteObj } from './models/vote.model.js';
import { DuplicateItemException, NotFoundPlayListException, NotFoundVoteException, NotFoundVoterException } from './repositoies/exception.js';

@Injectable()
export class PlaylistTrackVotesService {

	constructor(
		@Inject(I_VOTE_REPOSITORY)
		private repo: IVoteRepository
	) { }

	// should call when room owner active playlist
	// if oldPlaylistId provide deletePlayList before load once
	async activePlayList(
		playlistId: string,
		trackIds: string[],
		oldPlaylistId?: string
	): Promise<boolean> {
		try {
			if (oldPlaylistId) {
				await this.repo.deletePlayList(oldPlaylistId)
			}
			await this.repo.createPlayList(playlistId)
			for (let trackId of trackIds) {
				await this.repo.createVote(playlistId, trackId)
			}
			return true
		} catch (error: unknown) {
			if (error instanceof DuplicateItemException) {
				throw new ConflictException("Playlist already existed")
			} else if (error instanceof NotFoundPlayListException){
				throw new NotFoundException("Not found old playlist")
			} else {
				throw error
			}
		}
	}

	// should call when active playlist add track
	async createVote(playListId: string, trackId: string): Promise<boolean> {
		try {
			return  await this.repo.createVote(playListId, trackId)
		} catch (error: unknown) {
			if (error instanceof NotFoundPlayListException) {
				throw new NotFoundException("Not found playlist")
			} else if (error instanceof DuplicateItemException) {
				throw new ConflictException("Track already existed")
			} else {
				throw error
			}
		}
	}

	// should call when active playlist delete track
	async deleteVote(voteId: string): Promise<boolean> {
		try {
			return await this.repo.deleteVote(voteId)
		} catch (error: unknown) {
			if (error instanceof NotFoundVoteException) {
				throw new NotFoundException("Not found vote")
			} else {
				throw error
			}
		}
	}

	// member can increase vote point
	async addVote(voteId: string, voterId: string): Promise<boolean> {
		try {
			return await this.repo.addVote(voteId, voterId)
		} catch (error: unknown) {
			if (error instanceof NotFoundVoteException) {
				throw new NotFoundException("Not found vote")
			} else if (error instanceof DuplicateItemException) {
				throw new ConflictException("User already voted")
			} else {
				throw error
			}
		}
	}

	// member can decrese vote point
	async deVote(voteId: string, voterId: string): Promise<boolean> {
		try {
			return await this.repo.deVote(voteId, voterId)
		} catch (error: unknown) {
			if (error instanceof NotFoundVoteException) {
				throw new NotFoundException("Not found vote")
			} else if (error instanceof NotFoundVoterException) {
				throw new NotFoundException("Not found voter")
			} else {
				throw error
			}
		}
	}

	// admin can reset all vote point in active playlist
	async resetVoteAll(playListId: string): Promise<void> {
		try {
			await this.repo.resetVoteAll(playListId)
		} catch (error: unknown) {
			if (error instanceof NotFoundPlayListException) {
				throw new NotFoundException("Not found playlist")
			} else {
				throw error
			}
		}
	}

	// admin can reset vote point in active playlist
	async resetVote(voteId: string): Promise<void> {
		try {
			await this.repo.resetVote(voteId)
		} catch (error: unknown) {
			if (error instanceof NotFoundVoteException) {
				throw new NotFoundException("Not found vote")
			} else {
				throw error
			}
		}
	}

	async getVoteByPlayList(playListId: string): Promise<VoteResponseDto[]> {
		try {
			const playlistVotes = await this.repo.getVoteByPlayList(playListId)
			const votes: VoteResponseDto[] = []
			for (let vote of playlistVotes) {
				votes.push(this._toDto(vote))
			}
			return votes
		} catch (error: unknown) {
			if (error instanceof NotFoundPlayListException) {
				throw new NotFoundException("Not found playlist")
			} else {
				throw error
			}
		}
	}

	async getVote(voteId: string): Promise<VoteResponseDto> {
		try {
			const vote = await this.repo.getVote(voteId)
			return this._toDto(vote)
		} catch (error: unknown) {
			if (error instanceof NotFoundVoteException) {
				throw new NotFoundException("Not found vote")
			} else {
				throw error
			}
		}
	}

	_toDto(voteObj: VoteObj) {
		const voteDto = new VoteResponseDto()
		voteDto.id = voteObj.id
		voteDto.playListId = voteObj.playListId
		voteDto.trackId = voteObj.trackId
		voteDto.point = voteObj.point
		voteDto.voter = [...voteObj.voter]

		return voteDto
	}
}
