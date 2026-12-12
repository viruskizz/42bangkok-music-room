import { PlayListCreateDto } from "../dto/playlist-create.dto.js"
import { PlayList } from "../models/playlist.model.js"

export interface IPlaylistsRepository {
    // CRUD
    create(playlistCreateDto: PlayListCreateDto, userId: string)
        : Promise<PlayList|undefined>
    get(playListId: string): Promise<PlayList|undefined>
    delete(playListId: string): Promise<void>
    reset(playListId: string): Promise<PlayList|undefined>

    // Manage Track
    addTrack(playListId: string, trackId: string): Promise<PlayList|undefined>
    removeTrack(playListId: string, trackId: string): Promise<PlayList|undefined>
    reOrderTrack(fromIndex: number, toIndex: number): Promise<PlayList|undefined>

    // Vote
    // vote(playListId: string, trackId:string): Promise<PlayList|undefined>
    // deVote(playListId: string, trackId:string): Promise<PlayList|undefined>
    // resetVote(playListId: string): Promise<PlayList|undefined>
}

export const I_PLAY_LISTS_REPOSITORY = Symbol('I_PLAY_LISTS_REPOSITORY')