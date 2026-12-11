import { PlayList } from "../models/playlist.model.js"

export interface IPlaylistsRepository {
    get(playListId: string): Promise<PlayList|undefined>
    addTrack(playListId: string, trackId: string): Promise<PlayList|undefined>
    removeTrack(playListId: string, trackId: string): Promise<PlayList|undefined>
    vote(playListId: string, trackId:string): Promise<PlayList|undefined>
    deVote(playListId: string, trackId:string): Promise<PlayList|undefined>
    reOrderTrack(fromIndex: number, toIndex: number): Promise<PlayList|undefined>
    resetVote(playListId: string): Promise<PlayList|undefined>
    reset(playListId: string): Promise<PlayList|undefined>
}