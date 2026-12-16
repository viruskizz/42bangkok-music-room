import { BadRequestException, ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { I_PLAY_LISTS_REPOSITORY, type IPlaylistsRepository } from './repositories/playlists.repository.js';
import { PlayListCreateDto } from './dto/playlist-create.dto.js';
import { PlayListResponseDto } from './dto/playlist-response.dto.js';
import { PlayList } from './models/playlist.model.js';


@Injectable()
export class PlaylistsService {

	constructor(
		@Inject(I_PLAY_LISTS_REPOSITORY)
		private repo: IPlaylistsRepository
	) { }

	// service for create playlist
	async create(playlistCreateDto: PlayListCreateDto, userId: string)
		: Promise<boolean> {
		this.repo.create(playlistCreateDto, userId)
		return true
	}

	// service for delete playlist
	async delete(playlistId: string, ownerId: string): Promise<boolean> {
		const playlist = await this.repo.get(playlistId)
		if (playlist.owner !== ownerId)
			throw new ForbiddenException()
		return this.repo.delete(playlistId)
	}

	// service for get playlist and its track
	async get(playlistId: string): Promise<PlayListResponseDto> {
		const playlist = await this.repo.get(playlistId)
		return this._toDto(playlist)
	}

	// service for get playlist by user
	async getByUser(userId: string): Promise<PlayListResponseDto[]> {
		const playlists = await this.repo.getByUser(userId)
		const plDto: PlayListResponseDto[] = []
		for (let pl of playlists) {
			plDto.push(this._toDto(pl))
		}
		return plDto
	}

	// service for add track into playlist
	async addTrack(playlistId: string, trackId: string): Promise<boolean> {
		return await this.repo.addTrack(playlistId, trackId)
	}

	// service for remove track from playlist
	async removeTrack(playlistId: string, trackId: string): Promise<boolean> {
		return await this.repo.removeTrack(playlistId, trackId)
	}

	// service for reorder track in playlist
	async reOrderTrack(playListId: string, fromIndex: number, toIndex: number)
	: Promise<boolean> {
		try {
			return await this.repo.reOrderTrack(playListId, fromIndex, toIndex)
		} catch (error: unknown) {
			if (error instanceof RangeError) {
				throw new BadRequestException
			} else {
				throw error
			}
		}
	}

	// service for remove all track from playlist
	async reset(playlistId: string): Promise<boolean> {
		return await this.repo.reset(playlistId)
	}

	_toDto(playlist: PlayList): PlayListResponseDto {
		const plDto = new PlayListResponseDto()
		plDto.id = playlist.id
		plDto.name = playlist.name
		plDto.owner = playlist.owner
		plDto.describe = playlist.describe
		plDto.trackIds = [...playlist.trackIds]
		return plDto
	}
}
