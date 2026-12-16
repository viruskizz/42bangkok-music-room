import { Test, TestingModule } from '@nestjs/testing';
import { PlaylistsService } from './playlists.service.js';
import { I_PLAY_LISTS_REPOSITORY, IPlaylistsRepository } from './repositories/playlists.repository.js';
import { PlayListCreateDto } from './dto/playlist-create.dto.js';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PlayListResponseDto } from './dto/playlist-response.dto.js';
import { PlayList } from './models/playlist.model.js';


describe('PlaylistsService', () => {
  let service: PlaylistsService;
  let repo: IPlaylistsRepository
  let playlistCreateDto: PlayListCreateDto;
  let playlistName: string

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlaylistsService,
        {
          provide: I_PLAY_LISTS_REPOSITORY,
          useValue: {
            create: vi.fn(),
            delete: vi.fn(),
            get: vi.fn(),
            addTrack: vi.fn(),
            removeTrack: vi.fn(),
            reOrderTrack: vi.fn(),
            reset: vi.fn()
          }
        }
      ],
    }).compile();

    service = module.get<PlaylistsService>(PlaylistsService);
    repo = module.get<IPlaylistsRepository>(I_PLAY_LISTS_REPOSITORY);
    playlistCreateDto = new PlayListCreateDto()
    playlistName= "hello playlist"
    playlistCreateDto.name = playlistName
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe("create", () => {

    it('should created', async() => {
      vi.spyOn(repo, "create").mockResolvedValue(true)

      expect(await service.create(playlistCreateDto, "user-uuid")).eq(true)
      expect(repo.create).toHaveBeenCalledOnce()
    })
  })

  describe("delete", () => {
    
    it('should delete', async() => {
      const playlist = new PlayList()
      const ownerId = "owner-uuid"
      playlist.owner = ownerId
      vi.spyOn(repo, "delete").mockResolvedValue(true)
      vi.spyOn(repo, "get").mockResolvedValue(playlist)
      expect(await service.delete("playlist-uuid", ownerId)).eq(true)
      expect(repo.delete).toHaveBeenCalledOnce()
      expect(repo.get).toHaveBeenCalledOnce()
    })

    it('should error not found', async() => {
      vi.spyOn(repo, "get").mockRejectedValue(new NotFoundException())
      await expect(service.delete("playlist-uuid", "ownerId"))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.get).toHaveBeenCalledOnce()
    })

    it('should error forbidden', async() => {
      const ownerId = "owner-uuid"
      const newPlaylist = new PlayList()
      newPlaylist.owner = ownerId
      vi.spyOn(repo, "get").mockResolvedValue(newPlaylist)

      await expect(service.delete("playlist-uuid", "ownerId"))
        .rejects.toBeInstanceOf(ForbiddenException)
      expect(repo.get).toHaveBeenCalledOnce()
    })
    
  })

  describe("get", () => {

    it('should get', async() => {
      vi.spyOn(repo, "get").mockResolvedValue(new PlayList())

      expect(await service.get("playlist-id")).toBeInstanceOf(PlayListResponseDto)
      expect(repo.get).toHaveBeenCalledOnce()
    })

    it('should error not found', async() => {
      vi.spyOn(repo, "get").mockRejectedValue(new NotFoundException())

      await expect(service.get("playlist-id"))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.get).toHaveBeenCalledOnce()
    })
    
  })

  describe("addTrack", () => {

    it("should add track", async() => {
      vi.spyOn(repo, "addTrack").mockResolvedValue(true)
      expect(await service.addTrack("playlist","track")).eq(true)
      expect(repo.addTrack).toHaveBeenCalledOnce()
    })

    it('should error not found', async() => {
      vi.spyOn(repo, "addTrack").mockRejectedValue(new NotFoundException())

      await expect(service.addTrack("playlist-id", "track"))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.addTrack).toHaveBeenCalledOnce()
    })
  })

  describe("removeTrack", () => {

    it("should remove track", async() => {
      vi.spyOn(repo, "removeTrack").mockResolvedValue(true)
      expect(await service.removeTrack("playlist","track")).eq(true)
      expect(repo.removeTrack).toHaveBeenCalledOnce()
    })

    it('should error not found', async() => {
      vi.spyOn(repo, "removeTrack").mockRejectedValue(new NotFoundException())

      await expect(service.removeTrack("playlist-id", "track"))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.removeTrack).toHaveBeenCalledOnce()
    })
  })

  describe("reOrderTrack", () => {

    it("should reOrder track", async() => {
      vi.spyOn(repo, "reOrderTrack").mockResolvedValue(true)
      expect(await service.reOrderTrack("playlist", 1, 2)).eq(true)
      expect(repo.reOrderTrack).toHaveBeenCalledOnce()
    })

    it('should error not found', async() => {
      vi.spyOn(repo, "reOrderTrack").mockRejectedValue(new NotFoundException())

      await expect(service.reOrderTrack("playlist-id", 1, 2))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.reOrderTrack).toHaveBeenCalledOnce()
    })

    it('should error not bad request', async() => {
      vi.spyOn(repo, "reOrderTrack").mockRejectedValue(new RangeError())

      await expect(service.reOrderTrack("playlist-id", 1, 2))
        .rejects.toBeInstanceOf(BadRequestException)
      expect(repo.reOrderTrack).toHaveBeenCalledOnce()
    })
  })

  describe("reset", () => {

    it("should reset track", async() => {
      vi.spyOn(repo, "reset").mockResolvedValue(true)
      expect(await service.reset("playlist")).eq(true)
      expect(repo.reset).toHaveBeenCalledOnce()
    })

    it('should error not found', async() => {
      vi.spyOn(repo, "reset").mockRejectedValue(new NotFoundException())

      await expect(service.reset("playlist-id"))
        .rejects.toBeInstanceOf(NotFoundException)
      expect(repo.reset).toHaveBeenCalledOnce()
    })
  })

});
