import { NotImplementedException } from "@nestjs/common";
import { PlayList } from "../models/playlist.model.js";
import { IPlaylistsRepository } from "./playlists.repository.js";
import { PlayListCreateDto } from "../dto/playlist-create.dto.js";
import { randomUUID } from "node:crypto";


export class InMemoryPlaylistsRepository implements IPlaylistsRepository {

    private _playLists: Map<string, PlayList>

    constructor() {
        this._playLists = new Map<string, PlayList>()
    }

    private _clonePlaylist(playlist: PlayList): PlayList {
        const clonePlayList = new PlayList()
        clonePlayList.id = playlist.id
        clonePlayList.describe = playlist.describe
        clonePlayList.name = playlist.name
        clonePlayList.owner = playlist.owner
        clonePlayList.trackIds = [...playlist.trackIds]

        return clonePlayList
    }
    
    async create(playlistCreateDto: PlayListCreateDto, userId: string)
    : Promise<PlayList | undefined> {
        const playlist = new PlayList()
        playlist.id = randomUUID()
        playlist.owner = userId
        playlist.name = playlistCreateDto.name
        playlist.describe = playlistCreateDto.describe
        playlist.trackIds = []
        this._playLists.set(playlist.id, playlist)
        return this._clonePlaylist(playlist)
    }

    async get(playListId: string): Promise<PlayList | undefined> {
        return this._playLists.get(playListId)
    }

    async addTrack(playListId: string, trackId: string): Promise<PlayList | undefined> {
        const playlist = this._playLists.get(playListId)
        if (!playlist) return undefined

        playlist.trackIds.push(trackId)

        return this._clonePlaylist(playlist)
    }

    async removeTrack(playListId: string, trackId: string): Promise<PlayList | undefined> {
        const playlist = this._playLists.get(playListId)
        if (!playlist) return undefined

        const index = playlist.trackIds.indexOf(trackId)
        if (index === -1) return undefined

        playlist.trackIds.splice(index, 1)
        return this._clonePlaylist(playlist)
    }

    reOrderTrack(fromIndex: number, toIndex: number): Promise<PlayList | undefined> {
        throw new NotImplementedException()
    }

    reset(playListId: string): Promise<PlayList | undefined> {
        throw new NotImplementedException()
    }

    delete(playListId: string): Promise<void> {
        throw new NotImplementedException()
    }
}