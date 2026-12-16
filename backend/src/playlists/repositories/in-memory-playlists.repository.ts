import { NotFoundException, NotImplementedException } from "@nestjs/common";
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
    : Promise<boolean> {
    const playlist = new PlayList()
    playlist.id = randomUUID()
    playlist.owner = userId
    playlist.name = playlistCreateDto.name
    playlist.describe = playlistCreateDto.describe
    playlist.trackIds = []
    this._playLists.set(playlist.id, playlist)
    return true
  }

  async delete(playListId: string): Promise<boolean> {
    return this._playLists.delete(playListId)
  }

  async get(playListId: string): Promise<PlayList> {
    const playlist = this._playLists.get(playListId)
    if (!playlist) throw new NotFoundException()
    return this._clonePlaylist(playlist)
  }

  async getByUser(userId: string): Promise<PlayList[]> {
    const playlist = [...this._playLists.values()]
    const userPlayList = playlist.filter(p => p.owner == userId)
    return userPlayList
  }

  async addTrack(playListId: string, trackId: string): Promise<boolean> {
    const playlist = this._playLists.get(playListId)
    if (!playlist) throw new NotFoundException()

    playlist.trackIds.push(trackId)
    return true
  }

  async removeTrack(playListId: string, trackId: string): Promise<boolean> {
    const playlist = this._playLists.get(playListId)
    if (!playlist) throw new NotFoundException()

    const index = playlist.trackIds.indexOf(trackId)
    if (index === -1) throw new NotFoundException()

    playlist.trackIds.splice(index, 1)
    return true
  }

  async reOrderTrack(playListId: string, fromIndex: number, toIndex: number)
  : Promise<boolean> {
    const playlist = this._playLists.get(playListId)
    if (!playlist) throw new NotFoundException()

    const trackIds = playlist.trackIds

    if (!Number.isInteger(fromIndex) || !Number.isInteger(toIndex))
      throw new RangeError()

    if (!trackIds[fromIndex] || !trackIds[toIndex])
      throw new RangeError()
  
    const temp = playlist.trackIds[toIndex]
    playlist.trackIds[toIndex] = playlist.trackIds[fromIndex]
    playlist.trackIds[fromIndex] = temp

    return true
  }

  async reset(playListId: string): Promise<boolean> {
    const playlist = this._playLists.get(playListId)
    if(!playlist) throw new NotFoundException()

    playlist.trackIds = []
    return true
  }
}