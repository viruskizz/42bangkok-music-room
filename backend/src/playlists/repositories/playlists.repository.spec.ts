import { PlayListCreateDto } from "../dto/playlist-create.dto.js"
import { PlayList } from "../models/playlist.model.js"
import { InMemoryPlaylistsRepository } from "./in-memory-playlists.repository.js"
import { IPlaylistsRepository } from "./playlists.repository.js"


describe('PlayListsRepository', () => {

    let repo: IPlaylistsRepository
    let playlistCreateDto: PlayListCreateDto
    let userId: string
    let existingPlayList: PlayList | undefined

    beforeEach( async () => {
        repo = new InMemoryPlaylistsRepository()
        
        userId = '7c82a727-c7ee-4bab-8a74-da1279c5c60f'

        playlistCreateDto = new PlayListCreateDto()
        playlistCreateDto.name = "Relax"

        existingPlayList = await repo.create(playlistCreateDto, userId)
    })

    describe('create', () => {
        it('should create playlist', async () => {
            const playlist = await repo.create(playlistCreateDto, userId)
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
        it('should get playlist', async () => {
            if (!existingPlayList) throw new Error()
            const playlist = await repo.get(existingPlayList.id)
            if (!playlist) throw new Error()
            expect(playlist).toBeInstanceOf(PlayList)
            expect(playlist.owner).eq(userId)
            expect(playlist.name).eq(playlistCreateDto.name)
            expect(playlist.trackIds).length(0)
            expect(playlist.describe).toBeUndefined()
            expect(playlist.id).toBeDefined()
        })

        it('should get undifined', async () => {
            expect(await repo.get('fake-uuid')).toBeUndefined()
        })
    })

    describe('addTrack', () => {

        let trackId = 'track-uuid'

        it('should add track', async () => {
            if (!existingPlayList) throw new Error()
            const playlist = await repo.addTrack(existingPlayList.id, trackId)
            
            if (!playlist) throw new Error()
            
            expect(playlist).toBeInstanceOf(PlayList)
            expect(playlist.trackIds).length(1)
            expect(playlist.trackIds[0]).eq(trackId)
        })

        it('should undefine with wrong room', async () => {
            expect(await repo.addTrack('fake-uuid', trackId)).toBeUndefined()
        })
    })

    describe('remove track', () => {

        let trackId = "track-uuid"

        it('should remove track', async() => {
            if(!existingPlayList) throw new Error()
            await repo.addTrack(existingPlayList.id, trackId)

            let playlist = await repo.get(existingPlayList.id)
            if(!playlist) throw new Error()
            expect(playlist.trackIds).length(1)
            expect(playlist.trackIds[0]).eq(trackId)

            await repo.removeTrack(existingPlayList.id, trackId)
            playlist = await repo.get(existingPlayList.id)
            if(!playlist) throw new Error()
            expect(playlist.trackIds).length(0)
        })

        it('should return undefine', async() => {
            if (!existingPlayList) throw new Error()
            expect(await repo.removeTrack('fake-playlist-uuid', trackId)).toBeUndefined()
            expect(await repo.removeTrack(existingPlayList.id, 'fake-track-uuid')).toBeUndefined()
        })
    })
})