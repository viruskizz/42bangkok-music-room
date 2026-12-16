import { NotFoundException } from "@nestjs/common"
import { PlayListCreateDto } from "../dto/playlist-create.dto.js"
import { PlayList } from "../models/playlist.model.js"
import { InMemoryPlaylistsRepository } from "./in-memory-playlists.repository.js"
import { IPlaylistsRepository } from "./playlists.repository.js"


describe('PlayListsRepository', () => {

  let repo: IPlaylistsRepository
  let playlistCreateDto: PlayListCreateDto
  let userId: string

  beforeEach(async () => {
    repo = new InMemoryPlaylistsRepository()

    userId = '7c82a727-c7ee-4bab-8a74-da1279c5c60f'

    playlistCreateDto = new PlayListCreateDto()
    playlistCreateDto.name = "Relax"
  })

  describe('create', () => {

    it('should create playlist', async () => {
      expect(await repo.create(playlistCreateDto, userId)).eq(true)
      const playlists = await repo.getByUser(userId)
      expect(playlists).length(1)

      const playlist = playlists[0]

      if (!playlist) throw new Error()
      expect(playlist).toBeInstanceOf(PlayList)
      expect(playlist.owner).eq(userId)
      expect(playlist.name).eq(playlistCreateDto.name)
      expect(playlist.trackIds).length(0)
      expect(playlist.describe).toBeUndefined()
      expect(playlist.id).toBeDefined()
    })
  })

  describe('get', () => {
    it('should error not found', async () => {
      await expect(repo.get('fake-uuid'))
        .rejects.toBeInstanceOf(NotFoundException)
    })
  })

  describe('getByUser', () => {
    it('should return empty', async () => {
      expect(await repo.getByUser("fake-user-id")).length(0)
    })
  })

  describe('addTrack', () => {

    const trackId = 'track-uuid'

    it('should add track', async () => {
      expect(await repo.create(playlistCreateDto, userId)).eq(true)

      const userPlayLists = await repo.getByUser(userId)
      expect(userPlayLists).length(1)
      let playlist = userPlayLists[0]
      expect(playlist.trackIds).length(0)

      expect(await repo.addTrack(playlist.id, trackId)).eq(true)
      playlist = await repo.get(playlist.id)
      expect(playlist.trackIds).length(1)
      expect(playlist.trackIds).include(trackId)
    })

    it('should undefine with wrong room', async () => {
      await expect(repo.addTrack('fake-uuid', trackId))
        .rejects.toBeInstanceOf(NotFoundException)
    })
  })

  describe('remove track', () => {

    let trackId = "track-uuid"
    let playlist: PlayList

    beforeEach(async () => {
      // add track before
      expect(await repo.create(playlistCreateDto, userId)).eq(true)
      const userPlayLists = await repo.getByUser(userId)
      expect(userPlayLists).length(1)
      playlist = userPlayLists[0]
      expect(playlist.trackIds).length(0)
      expect(await repo.addTrack(playlist.id, trackId)).eq(true)
      playlist = await repo.get(playlist.id)
      expect(playlist.trackIds).length(1)
      expect(playlist.trackIds).include(trackId)
    })

    it('should remove track', async () => {
      // remove track
      expect(await repo.removeTrack(playlist.id, trackId)).eq(true)
      playlist = await repo.get(playlist.id)
      expect(playlist.trackIds).length(0)
    })

    it('should error not found', async () => {
      await expect(repo.removeTrack(playlist.id, "fake-track-uuid"))
        .rejects.toBeInstanceOf(NotFoundException)
      await expect(repo.removeTrack("fake-playlist-uuid", trackId))
        .rejects.toBeInstanceOf(NotFoundException)
    })
  })

  describe('reOrderTrack', () => {

    let trackIds = ["track-uuid-001", "track-uuid-002", "track-uuid-003", "track-uuid-004"]
    let playlist: PlayList

    beforeEach(async() => {
      expect(await repo.create(playlistCreateDto, userId)).eq(true)
      const userPlayLists = await repo.getByUser(userId)
      expect(userPlayLists).length(1)
      playlist = userPlayLists[0]
      expect(playlist.trackIds).length(0)

      // add track
      for(let trackId of trackIds) {
        expect(await repo.addTrack(playlist.id, trackId)).eq(true)
      }
    })

    it('should re order track', async () => {

      await repo.reOrderTrack(playlist.id, 0, 3)
      playlist = await repo.get(playlist.id)

      const trackIds = playlist.trackIds
      expect(trackIds).length(4)
      expect(trackIds[0]).eq("track-uuid-004")
      expect(trackIds[3]).eq("track-uuid-001")
    })

    it('should range error', async () => {
      await expect(repo.reOrderTrack(playlist.id, 3, 4))
        .rejects.toBeInstanceOf(RangeError)
    })

    it('should not found error', async () => {
      await expect(repo.reOrderTrack("fake-playlist-uuid", 3, 4))
        .rejects.toBeInstanceOf(NotFoundException)
    })
  })

  describe('reset', () => {
    let trackIds = ["track-uuid-001", "track-uuid-002", "track-uuid-003", "track-uuid-004"]
    let playlist: PlayList

    beforeEach(async() => {
      expect(await repo.create(playlistCreateDto, userId)).eq(true)
      const userPlayLists = await repo.getByUser(userId)
      expect(userPlayLists).length(1)
      playlist = userPlayLists[0]
      expect(playlist.trackIds).length(0)

      // add track
      for(let trackId of trackIds) {
        expect(await repo.addTrack(playlist.id, trackId)).eq(true)
      }
    })

    it('should reset track', async() => {
      playlist = await repo.get(playlist.id)
      expect(playlist.trackIds).length(4)

      expect(await repo.reset(playlist.id)).eq(true)
      playlist = await repo.get(playlist.id)
      expect(playlist.trackIds).length(0)
    })

    it('should not found error', async () => {
      await expect(repo.reset("fake-id"))
        .rejects.toBeInstanceOf(NotFoundException)
    })
  })

  describe("delete", () => {

    it('should delete', async() => {
      expect(await repo.create(playlistCreateDto, userId)).eq(true)
      const userPlayLists = await repo.getByUser(userId)
      expect(userPlayLists).length(1)

      const playlist = userPlayLists[0]
      expect(await repo.delete(playlist.id)).eq(true)
    })

    it('should return false', async () => {
      expect(await repo.delete("fake-id")).eq(false)
    })
  })
})