import { InMemoryVoteRepository } from "./in-memory-vote.repository.js"
import { 
    DuplicateItemException,
    NotFoundPlayListException,
    NotFoundVoteException,
    NotFoundVoterException
} from "./exception.js"
import { VoteObj } from "../models/vote.model.js"
import { Test, TestingModule } from "@nestjs/testing"
import { I_VOTE_REPOSITORY, IVoteRepository } from "./vote.repository.js"


describe('VoteRepotory', () => {

  let repo: IVoteRepository

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [{
        provide: I_VOTE_REPOSITORY,
        useClass: InMemoryVoteRepository
      }]
    }).compile()
    repo = module.get<IVoteRepository>(I_VOTE_REPOSITORY)
  })

  describe('createPlayList', () => {

    it('should create playlist', async() => {
      expect(await repo.createPlayList("playlist-uuid")).eq(true)
    })

    it('sould error exist item', async() => {
      expect(await repo.createPlayList("playlist-uuid")).eq(true)
      await expect(repo.createPlayList("playlist-uuid"))
        .rejects.toBeInstanceOf(DuplicateItemException)
    })
  })

  describe('deletePlayList', () => {

    let playlistId: string
    let trackId:string

    beforeEach(async() => {
      playlistId = 'playlist-uuid'
      trackId = 'track-uuid'
    })

    it('should error not found', async () => {
      await expect(repo.deletePlayList("fake-playlist-uuid"))
        .rejects.toBeInstanceOf(NotFoundPlayListException)
    })

    it('should delete playlist', async() => {
      expect(await repo.createPlayList(playlistId)).eq(true)
      expect(await repo.deletePlayList(playlistId)).eq(true)
    })

    it('should delete playlist and vote is in it', async () => {
      expect(await repo.createPlayList(playlistId)).eq(true)
      expect(await repo.createVote(playlistId, trackId)).eq(true)

      const playlistVotes = await repo.getVoteByPlayList(playlistId)
      expect(playlistVotes).length(1)

      const vote = await repo.getVote(playlistId, trackId)
      if(!vote) throw new Error()
      expect(playlistVotes[0].id).eq(vote.id)

      expect(await repo.deletePlayList(playlistId)).eq(true)
      await expect(repo.getVoteByPlayList(playlistId))
        .rejects.toBeInstanceOf(NotFoundPlayListException)
      await expect(repo.getVote(vote.id))
        .rejects.toBeInstanceOf(NotFoundVoteException)
    })
  })

  describe('getPlaylist', () => {

    let playlistId: string

    beforeEach(async() => {
      playlistId = 'playlist-uuid'
    })

    it('should get error not fould', async () => {
      await expect(repo.getVoteByPlayList("fake-playlist-uuid"))
        .rejects.toBeInstanceOf(NotFoundPlayListException)
    })

    it('should get play list vote', async () => {
      if (!await repo.createPlayList(playlistId)) throw new Error()

      const playlistVotes = await repo.getVoteByPlayList(playlistId)
      expect(playlistVotes).length(0)
    })
  })

  describe('createVote', () => {

    let playlistId: string
    let trackId:string

    beforeEach(async() => {
      playlistId = 'playlist-uuid'
      trackId = 'track-uuid'
    })

    it('should error not found playlist', async() => {
      await expect(repo.createVote("fake-playlist-uuid", "fake-track-uuid"))
        .rejects.toBeInstanceOf(NotFoundPlayListException)
    })

    it('should not create duplicate track in playlist', async() => {
      expect(await repo.createPlayList(playlistId)).eq(true)
      expect(await repo.createVote(playlistId, trackId)).toBeDefined()

      await expect(repo.createVote(playlistId, trackId))
        .rejects.toBeInstanceOf(DuplicateItemException)

      const anotherPlaylistId = "another-playlist-uuid"
      expect(await repo.createPlayList(anotherPlaylistId)).eq(true)
      expect(await repo.createVote(anotherPlaylistId, trackId)).toBeDefined()
    })

    it('should create vote', async() => {
      
      expect(await repo.createPlayList(playlistId)).eq(true)
      expect(await repo.createVote(playlistId, trackId)).eq(true)

      const vote = await repo.getVote(playlistId, trackId)
      
      expect(vote.playListId).eq(playlistId)
      expect(vote.trackId).eq(trackId)
      expect(vote.id).toBeDefined()
      expect(vote.point).eq(0)
      expect(vote.voter).length(0)
    })

  })

  describe('deleteVote', () => {

    let playListId: string
    let trackId: string
    let existingVote: VoteObj

    beforeEach(async () => {
      playListId = "mock-playlist-uuid"
      trackId = "mock-trackId"

      await repo.createPlayList(playListId)
      await repo.createVote(playListId, trackId)
      existingVote = await repo.getVote(playListId, trackId)
    })

    it('should delete vote', async () => {
      expect(await repo.deleteVote(existingVote.id)).eq(true)
      await expect(repo.getVote(existingVote.id))
        .rejects.toBeInstanceOf(NotFoundVoteException)
      await expect(repo.getVote(playListId, trackId))
        .rejects.toBeInstanceOf(NotFoundVoteException)
    })

    it('should error not found', async() => {
      await expect(repo.deleteVote('fake-vote-uuid'))
        .rejects.toBeInstanceOf(NotFoundVoteException)
    })


  })

  describe('addVote', () => {

    let playListId: string
    let trackId: string
    let voterId: string
    let existingVote: VoteObj

    beforeEach(async () => {
      playListId = "mock-playlist-uuid"
      trackId = "mock-trackId"
      voterId = "mock-voterId"

      await repo.createPlayList(playListId)
      await repo.createVote(playListId, trackId)
      existingVote = await repo.getVote(playListId, trackId)
    })

    it('should add vote', async () => {
      expect(await repo.addVote(existingVote.id, voterId)).eq(true)
      const vote = await repo.getVote(existingVote.id)
      if (!vote) throw new Error()
      expect(vote.point).eq(1)
      expect(vote.voter).include(voterId)
    })

    it('should error not found', async () => {
      await expect(repo.addVote("fake-vote-uuid", voterId))
        .rejects.toBeInstanceOf(NotFoundVoteException)
    })

    it('can not add user voted', async () => {
      expect(await repo.addVote(existingVote.id, voterId)).eq(true)
      await expect(repo.addVote(existingVote.id, voterId))
        .rejects.toBeInstanceOf(DuplicateItemException)
    })
  })

  describe('devote', () => {

    let playListId: string
    let trackId: string
    let voterId: string
    let existingVote: VoteObj

    beforeEach(async () => {
      playListId = "mock-playlist-uuid"
      trackId = "mock-trackId"
      voterId = "mock-voterId"

      await repo.createPlayList(playListId)
      await repo.createVote(playListId, trackId)
      existingVote = await repo.getVote(playListId, trackId)
    })

    it("should devote", async () => {
      expect(await repo.addVote(existingVote.id, voterId)).eq(true)
      let vote = await repo.getVote(existingVote.id)
      expect(vote.point).eq(1)

      expect(await repo.deVote(existingVote.id, voterId)).eq(true)
      vote = await repo.getVote(existingVote.id)
      expect(vote.point).eq(0)
    })

    it("should error vote not found", async () => {
      await expect(repo.deVote('fake-vote-uuid', voterId))
        .rejects.toBeInstanceOf(NotFoundVoteException)
    })

    it("should error user not found", async () => {
      await expect(repo.deVote(existingVote.id, "fake-voter-id"))
        .rejects.toBeInstanceOf(NotFoundVoterException)
    })
  })

  describe('reset vote', () => {

    let playListId: string
    let trackId: string
    let existingVote: VoteObj

    beforeEach(async () => {
      playListId = "mock-playlist-uuid"
      trackId = "mock-trackId"

      await repo.createPlayList(playListId)
      await repo.createVote(playListId, trackId)
      existingVote = await repo.getVote(playListId, trackId)
    })

    it('should reset vote', async () => {
      expect(await repo.addVote(existingVote.id, 'voter-uuid-001')).eq(true)
      expect(await repo.addVote(existingVote.id, 'voter-uuid-002')).eq(true)
      let vote = await repo.getVote(existingVote.id)
      expect(vote.point).eq(2)

      await repo.resetVote(existingVote.id)
      vote = await repo.getVote(existingVote.id)
      expect(vote.point).eq(0)
    })

    it('should error not found', async () => {
      await expect(repo.resetVote('fake-vote-id'))
        .rejects.toBeInstanceOf(NotFoundVoteException)
    })
  })

  describe('resetVoteAll', () => {

    let playListId: string
    let trackIds: string[]
    let voterId: string

    beforeEach(async () => {
      playListId = "mock-playlist-uuid"
      trackIds = ['track-uuid-1', 'track-uuid-2', 'track-uuid-3']
      voterId = "mock-voterId"

      await repo.createPlayList(playListId)
      for (let trackId of trackIds) {
        await repo.createVote(playListId, trackId)
      }
    })

    it('should reset all', async () => {
      const playlistVotes = await repo.getVoteByPlayList(playListId)
      for (let vote of playlistVotes) {
        expect(await repo.addVote(vote.id, voterId)).eq(true)
        expect((await repo.getVote(vote.id)).point).eq(1)
      }

      await repo.resetVoteAll(playListId)
      for (let vote of playlistVotes) {
        expect((await repo.getVote(vote.id)).point).eq(0)
      }
    })
  })

})