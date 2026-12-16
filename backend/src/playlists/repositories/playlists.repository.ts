import { PlayListCreateDto } from "../dto/playlist-create.dto.js"
import { PlayList } from "../models/playlist.model.js"

export interface IPlaylistsRepository {
  // CRUD
  create(playlistCreateDto: PlayListCreateDto, userId: string): Promise<boolean>
  get(playListId: string): Promise<PlayList>
  getByUser(userId: string): Promise<PlayList[]>
  delete(playListId: string): Promise<boolean>
  reset(playListId: string): Promise<boolean>

  // Manage Track
  addTrack(playListId: string, trackId: string): Promise<boolean>
  removeTrack(playListId: string, trackId: string): Promise<boolean>
  reOrderTrack(playListId: string, fromIndex: number, toIndex: number): Promise<boolean>

}

export const I_PLAY_LISTS_REPOSITORY = Symbol('I_PLAY_LISTS_REPOSITORY')