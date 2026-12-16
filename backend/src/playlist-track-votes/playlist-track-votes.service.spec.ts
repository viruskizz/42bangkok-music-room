import { Test, TestingModule } from '@nestjs/testing';
import { PlaylistTrackVotesService } from './playlist-track-votes.service.js';
import { I_VOTE_REPOSITORY, IVoteRepository } from './repositoies/vote.repository.js';
import { 
  DuplicateItemException, 
  NotFoundPlayListException, 
  NotFoundVoteException, 
  NotFoundVoterException} from './repositoies/exception.js';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { should } from 'vitest';
import { VoteResponseDto } from './dto/vote-response.dto.js';


describe('PlaylistTrackVotesService', () => {
  let service: PlaylistTrackVotesService;
  let repo: IVoteRepository
  let playlistId: string
  let trackIds: string[]

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlaylistTrackVotesService,
        {
          provide: I_VOTE_REPOSITORY,
          useValue: {
            createPlayList: vi.fn(),
            deletePlayList: vi.fn(),
            createVote: vi.fn(),
            deleteVote: vi.fn(),
            addVote: vi.fn(),
            deVote: vi.fn(),
            resetVoteAll: vi.fn(),
            resetVote: vi.fn(),
            getVoteByPlayList: vi.fn(),
            getVote: vi.fn()
          }
        }
      ],
    }).compile();

    service = module.get<PlaylistTrackVotesService>(PlaylistTrackVotesService);
    repo = module.get<IVoteRepository>(I_VOTE_REPOSITORY)
    playlistId = "playlist-uuid-001"
    trackIds = [
      "trackId-uuid-001", 
      "trackId-uuid-002", 
      "trackId-uuid-003"
    ]
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('activePlayList', async () => {

    it('should active playlist', async () => {      
      vi.spyOn(repo, "createPlayList").mockResolvedValue(true)
      vi.spyOn(repo, "createVote").mockResolvedValue(true)

      expect(await service.activePlayList(playlistId, trackIds)).eq(true)
      expect(repo.createPlayList).toHaveBeenCalledOnce()
      expect(repo.createVote).toHaveBeenCalledTimes(3)
    })

    it('should error ConflictException with duplicate playlist', async() => {
      vi.spyOn(repo, 'createPlayList').mockRejectedValue(new DuplicateItemException())

      await expect(service.activePlayList(playlistId, trackIds))
        .rejects.toBeInstanceOf(ConflictException)
      expect(repo.createPlayList).toHaveBeenCalledOnce()
    })

    it('should error not found with wrong old playlist', async () => {
      vi.spyOn(repo, 'deletePlayList').mockRejectedValue(new NotFoundPlayListException())

      await expect(service.activePlayList(playlistId, trackIds, "old-playlist-uuid"))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.deletePlayList).toHaveBeenCalledOnce()
    })

  })


  describe('createVote', () => {

    it('should create vote', async() => {
      vi.spyOn(repo, 'createVote').mockResolvedValue(true)

      expect(await service.createVote(playlistId, trackIds[1])).eq(true)
      expect(repo.createVote).toHaveBeenCalledOnce()
    })

    it('should error not found with playlist not found', async () => {
      vi.spyOn(repo, 'createVote').mockRejectedValue(new NotFoundPlayListException())

      await expect(service.createVote(playlistId, trackIds[1]))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.createVote).toHaveBeenCalledOnce()
    })

    it('should error conflict with duplicate track', async() => {
      vi.spyOn(repo, 'createVote').mockRejectedValue(new DuplicateItemException())

      await expect(service.createVote(playlistId, trackIds[1]))
        .rejects.toBeInstanceOf(ConflictException)
      expect(repo.createVote).toHaveBeenCalledOnce()
    })
  })

  describe('deleteVote', () => {

    it('should delete Vote', async () => {
      vi.spyOn(repo, 'deleteVote').mockResolvedValue(true)

      expect(await service.deleteVote("vote-id")).eq(true)
      expect(repo.deleteVote).toHaveBeenCalledOnce()
    })

    it('should error not found', async() => {
      vi.spyOn(repo, 'deleteVote').mockRejectedValue(new NotFoundVoteException())

      await expect(service.deleteVote("vote-id"))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.deleteVote).toHaveBeenCalledOnce()
    })
  })

  describe('addVote', () => {
    it('should add vote', async () => {
      vi.spyOn(repo, "addVote").mockResolvedValue(true)

      expect(await service.addVote("vote-uuid", "voter-uuid")).eq(true)
      expect(repo.addVote).toHaveBeenCalledOnce()
    })

    it('should error Conflict with duplicate voter', async() => {
      vi.spyOn(repo, "addVote").mockRejectedValue(new DuplicateItemException())

      await expect(service.addVote("vote-uuid", "voter-uuid"))
        .rejects.toBeInstanceOf(ConflictException)
      expect(repo.addVote).toHaveBeenCalledOnce()
    })

    it('should error Not found', async() => {
      vi.spyOn(repo, "addVote").mockRejectedValue(new NotFoundVoteException())

      await expect(service.addVote("vote-uuid", "voter-uuid"))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.addVote).toHaveBeenCalledOnce()
    })
  })

  describe('devote', () => {

    it('should be devote', async() => {
      vi.spyOn(repo, "deVote").mockResolvedValue(true)

      expect(await service.deVote("vote-uuid", "voter-uuid")).eq(true)
      expect(repo.deVote).toHaveBeenCalledOnce()
    })

    it('should be error not found vote', async() => {
      vi.spyOn(repo, "deVote").mockRejectedValue(new NotFoundVoteException())

      await expect(service.deVote("vote-uuid", "voter-uuid"))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.deVote).toHaveBeenCalledOnce()
    })

    it('should be error not found voter', async() => {
      vi.spyOn(repo, "deVote").mockRejectedValue(new NotFoundVoterException())

      await expect(service.deVote("vote-uuid", "voter-uuid"))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.deVote).toHaveBeenCalledOnce()
    })
  })

  describe('resetVoteAll', () => {

    it('should be reset all vote in playlist', async () => {
      vi.spyOn(repo, "resetVoteAll").mockResolvedValue(undefined)

      expect(await service.resetVoteAll(playlistId)).toBeUndefined()
      expect(repo.resetVoteAll).toHaveBeenCalledOnce()
    })

    it('should be error playlist not found', async () => {
      vi.spyOn(repo, "resetVoteAll").mockRejectedValue(new NotFoundPlayListException())

      await expect(service.resetVoteAll(playlistId))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.resetVoteAll).toHaveBeenCalledOnce()
    })
  })

  describe('resetVote', () => {
    it('should be reset vote', async () => {
      vi.spyOn(repo, "resetVote").mockResolvedValue(undefined)

      expect(await service.resetVote("vote-uuid")).toBeUndefined()
      expect(repo.resetVote).toHaveBeenCalledOnce()
    })

    it('should be be error not found vote', async () => {
      vi.spyOn(repo, "resetVote").mockRejectedValue(new NotFoundVoteException())

      await expect(service.resetVote("vote-uuid"))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.resetVote).toHaveBeenCalledOnce()
    })
  })

  describe("getVoteByPlayList", () => {

    it("should get votes", async() => {
      vi.spyOn(repo, "getVoteByPlayList").mockResolvedValue([])

      expect(await service.getVoteByPlayList(playlistId)).length(0)
    })

    it("should be error not found playlist", async() => {
      vi.spyOn(repo, "getVoteByPlayList").mockRejectedValue(new NotFoundPlayListException())

      await expect(service.getVoteByPlayList(playlistId))
        .rejects.toBeInstanceOf(NotFoundException)
    })
  })

  describe("getVote", () => {

    it("should get vote", async() => {
      const voteObj = {
        id: "string",
        playListId: "string",
        trackId: "string",
        point: 1,
        voter: ["string"]
      }
      vi.spyOn(repo, "getVote").mockResolvedValue(voteObj)

      expect(await service.getVote("vote-uuid")).toBeInstanceOf(VoteResponseDto)
      expect(repo.getVote).toHaveBeenCalledOnce()
    })

    it("should be error not found vote", async() => {
      vi.spyOn(repo, "getVote").mockRejectedValue(new NotFoundVoteException())

      await expect(service.getVote("vote-uuid"))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.getVote).toHaveBeenCalledOnce()
    })
  })

});
