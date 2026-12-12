import { RoomUpdateDto } from "../../rooms/dto/room-update.dto.js"
import { InMemoryVoteRepository, Vote } from "./in-memory-vote.repository.js"


describe('VoteRepotory', () => {

  let repo: InMemoryVoteRepository

  beforeEach(() => {
    repo = new InMemoryVoteRepository()
  })

  describe('addVote', () => {

    let playListId: string
    let trackId: string
    let userId: string

    beforeEach(async () => {
      playListId = "mock-playlist-uuid"
      trackId = "mock-trackId"
      userId = "mock-userId"
    })

    it('should add vote', () => {
      expect(repo.addVote(playListId, trackId, userId)).eq(true)
      const vote = repo.get(playListId, trackId)
      if (!vote) throw new Error()
      expect(vote.point).eq(1)
      expect(vote.isVoted(userId)).eq(true)
    })

    it('can not add if user voted', () => {
      repo.addVote(playListId, trackId, userId)

      expect(repo.addVote(playListId, trackId, userId)).eq(false)
      const vote = repo.get(playListId, trackId)
      if (!vote) throw new Error()
      expect(vote.point).eq(1)
      expect(vote.isVoted(userId)).eq(true)
    })
  })

  describe('devote', () => {

    let playListId: string
    let trackId: string
    let userId: string

    beforeEach(async () => {
      playListId = "mock-playlist-uuid"
      trackId = "mock-trackId"
      userId = "mock-userId"
    })

    it("should devote", () => {
      repo.addVote(playListId, trackId, userId)

      expect(repo.devote(playListId, trackId, userId)).eq(true)
      let vote = repo.get(playListId, trackId)
      if (!vote) throw new Error()
      expect(vote.point).eq(0)
    })

    it("should false if user not found", async () => {
      repo.addVote(playListId, trackId, userId)

      expect(repo.devote(playListId, trackId, "fake-user-id")).eq(false)
      let vote = repo.get(playListId, trackId)
      if (!vote) throw new Error()
      expect(vote.point).eq(1)
    })

    it("should false if wrong playlist id", async () => {
      repo.addVote(playListId, trackId, userId)

      expect(repo.devote("fake-playlist-uuid", trackId, userId)).eq(false)
      let vote = repo.get(playListId, trackId)
      if (!vote) throw new Error()
      expect(vote.point).eq(1)
    })
  })

  describe('reset vote', () => {

    let playListId: string
    let trackId: string
    let userId: string

    beforeEach(async () => {
      playListId = "mock-playlist-uuid"
      trackId = "mock-trackId"
      userId = "mock-userId"

      repo.addVote(playListId, trackId, userId)
    })

    it('should reset vote', () => {
      let vote = repo.get(playListId, trackId)
      if (!vote) throw new Error()
      expect(vote.point).eq(1)

      repo.resetVote(playListId, trackId)
      vote = repo.get(playListId, trackId)
      if (!vote) throw new Error()
      expect(vote.point).eq(0)
    })

    it('should false when wrong track', async () => {
      expect(repo.resetVote(playListId, "fake-track-uuid")).eq(false)
    })
  })

  describe('resetVoteAll', () => {

    let playListId: string
    let trackId: string
    let userId: string

    beforeEach(async () => {
      playListId = "mock-playlist-uuid"
      trackId = "mock-trackId"
      userId = "mock-userId"

      repo.addVote(playListId, trackId, userId)
    })

    it('should reset all', () => {
      const targetPlayList = 'play-list-id-1'
      repo.addVote(targetPlayList, 'track-id-1', 'user-id')
      repo.addVote(targetPlayList, 'track-id-2', 'user-id')
      repo.addVote(targetPlayList, 'track-id-3', 'user-id')

      let targetVotes = repo.gets(targetPlayList)
      if (!targetVotes) throw new Error()
      expect(targetVotes).length(3)
      for(let vote of targetVotes.values()) {
        expect(vote.point).eq(1)
      }
      
      expect(repo.gets(playListId)).length(1)
      
      expect(repo.resetVoteAll(targetPlayList)).eq(true)
      expect(repo.gets(targetPlayList)).length(3)
      targetVotes = repo.gets(targetPlayList)
      if (!targetVotes) throw new Error()
      expect(targetVotes).length(3)
      for(let vote of targetVotes.values()) {
        expect(vote.point).eq(0)
      }
    })
  })

  describe('test clone vote', () => {

    let playListId: string
    let trackId: string
    let userId: string

    beforeEach(async () => {
      playListId = "mock-playlist-uuid"
      trackId = "mock-trackId"
      userId = "mock-userId"

      repo.addVote(playListId, trackId, userId)
    })
    
    it('should unchange in original vote get', () => {
      let voteEdit = repo.get(playListId, trackId)
      if (!voteEdit) throw new Error()
      expect(voteEdit.point).eq(1)

      voteEdit.decrease(userId)
      expect(voteEdit.point).eq(0)

      let voteRefreshFormOriginal = repo.get(playListId, trackId)
      if (!voteRefreshFormOriginal) throw new Error()
      expect(voteRefreshFormOriginal.point).eq(1)
    })

    it('should unchange in original vote gets', () => {
      let votes = repo.gets(playListId)
      if (!votes) throw new Error()

      let vote = votes.get(trackId)
      if (!vote) throw new Error()

      expect(vote.point).eq(1)
      vote.decrease(userId)
      expect(vote.point).eq(0)
      // for strong test track be delete
      votes.delete(trackId)

      // refresh from original
      votes = repo.gets(playListId)
      if (!votes) throw new Error()
      vote = votes.get(trackId)
      if (!vote) throw new Error()
      expect(vote.point).eq(1)
    })

  })
})