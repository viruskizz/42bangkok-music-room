import { ExecutionContext, INestApplication, ValidationPipe } from "@nestjs/common"
import { PlaylistsService } from "../src/playlists/playlists.service.js"
import { I_PLAY_LISTS_REPOSITORY, IPlaylistsRepository } from "../src/playlists/repositories/playlists.repository.js"
import { App } from "supertest/types.js"
import { Test, TestingModule } from "@nestjs/testing"
import { PlaylistsController } from "../src/playlists/playlists.controller.js"
import { InMemoryPlaylistsRepository } from "../src/playlists/repositories/in-memory-playlists.repository.js"
import { JwtAuthGuard } from "../src/auth/guards/jwt-auth.guard.js"
import { PlayListCreateDto } from "../src/playlists/dto/playlist-create.dto.js"
import request from "supertest"
import { PlayListResponseDto } from "../src/playlists/dto/playlist-response.dto.js"
import { PlaylistTrackDto } from "../src/playlists/dto/playlist-track.dto.js"
import { PlaylistTrackReOrderDto } from "../src/playlists/dto/playlist-track-re-order.dto.js"


describe("PlaylistsController (e2e)", () => {
  let app: INestApplication<App>
  let service: PlaylistsService
  let repo: IPlaylistsRepository

  let activeUserId: string
  let isGuardPass: boolean
  let playlistCreateDto: PlayListCreateDto

  beforeEach(async () => {
    activeUserId = "test-user"
    isGuardPass = true
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [PlaylistsController],
      providers: [
        PlaylistsService,
        {
          provide: I_PLAY_LISTS_REPOSITORY,
          useClass: InMemoryPlaylistsRepository
        }
      ]
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate(context: ExecutionContext){
          context.switchToHttp().getRequest().user = { id: activeUserId }
          return isGuardPass
        }
      })
      .compile()

    app = moduleFixture.createNestApplication()
    repo = moduleFixture.get<IPlaylistsRepository>(I_PLAY_LISTS_REPOSITORY)
    service = moduleFixture.get<PlaylistsService>(PlaylistsService)
    playlistCreateDto = new PlayListCreateDto()
    
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true
        }
      })
    )
    
    await app.init()
  })

  describe('/playlists (POST)', () => {
    
    it('should created playlist', () => {
      playlistCreateDto.name = "frist playlist"
      return request(app.getHttpServer())
        .post('/playlists').send(playlistCreateDto)
        .expect(201)
    })

    it('should error wrong dto', () => {
      return request(app.getHttpServer())
        .post('/playlists').send(playlistCreateDto)
        .expect(400)
    })

    it('should error at guard', () => {
      isGuardPass = false
      return request(app.getHttpServer())
        .post('/playlists').send(playlistCreateDto)
        .expect(403)
    })
  })

  describe("delete", () => {

    let playlists: PlayListResponseDto[] = []

    beforeEach(async () => {
      playlistCreateDto.name = "Happy New Year"
      await request(app.getHttpServer())
        .post('/playlists').send(playlistCreateDto)
        .expect(201)

      await request(app.getHttpServer())
        .get('/playlists')
        .expect(200)
        .expect(res => {
          playlists = [...res.body]
        })
      
      expect(playlists).length(1)
    })

    it("should delete playlist", async() => {
      await request(app.getHttpServer())
        .delete(`/playlists/${playlists[0].id}`)

      await request(app.getHttpServer())
        .get('/playlists')
        .expect(res => playlists = res.body)
      expect(playlists).length(0)
    })

    it('should Not found', async() => {
      await request(app.getHttpServer())
        .delete(`/playlists/fake-playlist-uuid`)
        .expect(404)
    })

    it('should error forbidden', async() => {
      activeUserId = 'fake-userid'
      await request(app.getHttpServer())
        .delete(`/playlists/${playlists[0].id}`)
        .expect(403)
    })

    it('should error at guard', () => {
      isGuardPass = false
      return request(app.getHttpServer())
        .delete(`/playlists/${playlists[0].id}`)
        .expect(403)
    })
  })

  describe("getPlaylists & getPlaylistsByUser", () => {

    let playlists: PlayListResponseDto[] = []
    let playlistName = "Happy New Year"

    beforeEach(async () => {
      playlistCreateDto.name = playlistName
      await request(app.getHttpServer())
        .post('/playlists').send(playlistCreateDto)
        .expect(201)
    })
    
    it("should get playlists by user", async() => {

      await request(app.getHttpServer())
        .get('/playlists')
        .expect(200)
        .expect(res => {
          playlists = [...res.body]
        })
      
      expect(playlists).length(1)
    })

    it("should get empty with fake user", async () => {
      activeUserId = 'fake-user-uuid'

      await request(app.getHttpServer())
        .get('/playlists')
        .expect(200)
        .expect(res => {
          playlists = [...res.body]
        })
      
      expect(playlists).length(0)
    })

    it('should error at guard', async () => {
      isGuardPass = false
      await request(app.getHttpServer())
        .get('/playlists')
        .expect(403)
    })

    it("should get Playlist by ID", async () => {
      await request(app.getHttpServer())
        .get('/playlists')
        .expect(200)
        .expect(res => {
          playlists = [...res.body]
        })
      
      expect(playlists).length(1)

      await request(app.getHttpServer())
        .get(`/playlists/${playlists[0].id}`)
        .expect(200)
        .expect(res => {
          expect(res.body.name).eq(playlistName)
        })
    })

    it('should error not found', async() => {
      await request(app.getHttpServer())
        .get(`/playlists/fake-playlist-id`)
        .expect(404)
    })

    it('should error not found', async() => {
      isGuardPass = false
      await request(app.getHttpServer())
        .get(`/playlists/fake-playlist-id`)
        .expect(403)
    })
  })

  describe("addTrack", () => {

    let playlists: PlayListResponseDto[] = []
    let playlistName = "Happy New Year"
    let trackId = "track-uuid-001"
    let addDto: PlaylistTrackDto

    beforeEach(async() => {
      playlistCreateDto.name = playlistName
      await request(app.getHttpServer())
        .post('/playlists').send(playlistCreateDto)
        .expect(201)

      await request(app.getHttpServer())
        .get('/playlists')
        .expect(200)
        .expect(res => {
          playlists = [...res.body]
        })

      addDto = new PlaylistTrackDto()
    })

    it("should add track", async () => {
      let playlist: PlayListResponseDto

      await request(app.getHttpServer())
        .get(`/playlists/${playlists[0].id}`)
        .expect(200)
        .expect(res => {
          expect(res.body.name).eq(playlistName)
          playlist = res.body
        })

      expect(playlist!.trackIds).length(0)

      addDto.id = trackId
      await request(app.getHttpServer())
        .post(`/playlists/${playlists[0].id}/tracks`).send(addDto)
        .expect(201)

      await request(app.getHttpServer())
        .get(`/playlists/${playlists[0].id}`)
        .expect(200)
        .expect(res => {
          expect(res.body.name).eq(playlistName)
          playlist = res.body
        })

      expect(playlist!.trackIds).length(1)
    })

    it('should error playlist not found', async () => {
      addDto.id = trackId
      await request(app.getHttpServer())
        .post(`/playlists/fake-playlist-id/tracks`).send(addDto)
        .expect(404)
    })

    it('should error dto', async () => {
      await request(app.getHttpServer())
        .post(`/playlists/fake-playlist-id/tracks`).send(addDto)
        .expect(400)
    })

    it('should error permission', async () => {
      addDto.id = trackId
      isGuardPass = false
      await request(app.getHttpServer())
        .post(`/playlists/fake-playlist-id/tracks`).send(addDto)
        .expect(403)
    })
  })

  describe("removeTrack", () => {

    let playlists: PlayListResponseDto[] = []
    let playlistName = "Happy New Year"
    let trackId = "track-uuid-001"
    let addDto: PlaylistTrackDto

    beforeEach(async() => {
      playlistCreateDto.name = playlistName
      await request(app.getHttpServer())
        .post('/playlists').send(playlistCreateDto)
        .expect(201)

      await request(app.getHttpServer())
        .get('/playlists')
        .expect(200)
        .expect(res => {
          playlists = [...res.body]
        })

      addDto = new PlaylistTrackDto()
      addDto.id = trackId
      await request(app.getHttpServer())
        .post(`/playlists/${playlists[0].id}/tracks`).send(addDto)
        .expect(201)
    })

    it("should add track", async () => {
      let playlist: PlayListResponseDto

      await request(app.getHttpServer())
        .get(`/playlists/${playlists[0].id}`)
        .expect(200)
        .expect(res => {
          expect(res.body.name).eq(playlistName)
          playlist = res.body
        })

      expect(playlist!.trackIds).length(1)

      // addDto.id = trackId
      await request(app.getHttpServer())
        .delete(`/playlists/${playlists[0].id}/tracks/${trackId}`)
        .expect(204)

      await request(app.getHttpServer())
        .get(`/playlists/${playlists[0].id}`)
        .expect(200)
        .expect(res => {
          expect(res.body.name).eq(playlistName)
          playlist = res.body
        })

      expect(playlist!.trackIds).length(0)
    })

    it('should error playlist not found', async () => {
      await request(app.getHttpServer())
        .delete(`/playlists/fake-playlist-id/tracks/${trackId}`)
        .expect(404)
    })

    it('should error track not found', async () => {
      await request(app.getHttpServer())
        .delete(`/playlists/${playlists[0].id}/tracks/fake-track-id`)
        .expect(404)
    })

    it('should error permission', async () => {
      isGuardPass = false
      await request(app.getHttpServer())
        .delete(`/playlists/${playlists[0].id}/tracks/${trackId}`)
        .expect(403)
    })
  })

  describe("reOrderTrack", () => {

    let playlists: PlayListResponseDto[] = []
    let playlistName = "Happy New Year"
    let trackIds = ["track-uuid-001", "track-uuid-002", "track-uuid-003", "track-uuid-004"]
    let addDto: PlaylistTrackDto
    let playlistId: string

    beforeEach(async() => {
      playlistCreateDto.name = playlistName
      await request(app.getHttpServer())
        .post('/playlists').send(playlistCreateDto)
        .expect(201)

      await request(app.getHttpServer())
        .get('/playlists')
        .expect(200)
        .expect(res => {
          playlists = [...res.body]
        })

      playlistId = playlists[0].id

      addDto = new PlaylistTrackDto()
      for (let trackId of trackIds) {
        addDto.id = trackId
        await request(app.getHttpServer())
          .post(`/playlists/${playlistId}/tracks`).send(addDto)
          .expect(201)
      }
    })
    
    it("should re order track", async () => {
      // expect 4 track
      let res = await request(app.getHttpServer())
        .get(`/playlists/${playlistId}`)
        .expect(200)
      let playlist = res.body
      expect(playlist.trackIds).length(4)
      for(let i = 0; i < trackIds.length; i++) {
        expect(playlist.trackIds[i]).eq(trackIds[i])
      }

      // act
      const orderDto = new PlaylistTrackReOrderDto()
      orderDto.from = 0
      orderDto.to = 3
      await request(app.getHttpServer())
        .patch(`/playlists/${playlist.id}/tracks`)
        .send(orderDto)
        .expect(204)

      // assert
      res = await request(app.getHttpServer())
        .get(`/playlists/${playlist.id}`)
        .expect(200)
      playlist = res.body
      expect(playlist.trackIds).length(4)
      expect(playlist.trackIds[0]).eq(trackIds[3])
      expect(playlist.trackIds[3]).eq(trackIds[0])
    })


    it("should error out of range", async() => {
      const orderDto = new PlaylistTrackReOrderDto()
      orderDto.from = 0
      orderDto.to = 4
      await request(app.getHttpServer())
        .patch(`/playlists/${playlistId}/tracks`)
        .send(orderDto)
        .expect(400)
    })

    it("should error out of range negative", async() => {
      const orderDto = new PlaylistTrackReOrderDto()
      orderDto.from = -1
      orderDto.to = 3
      await request(app.getHttpServer())
        .patch(`/playlists/${playlistId}/tracks`)
        .send(orderDto)
        .expect(400)
    })

    it("should error dto", async() => {
      const orderDto = new PlaylistTrackReOrderDto()
      await request(app.getHttpServer())
        .patch(`/playlists/${playlistId}/tracks`)
        .send(orderDto)
        .expect(400)
    })

    it("should error not found playlist", async() => {
      const orderDto = new PlaylistTrackReOrderDto()
      orderDto.from = 0
      orderDto.to = 3
      await request(app.getHttpServer())
        .patch(`/playlists/playlistId/tracks`)
        .send(orderDto)
        .expect(404)
    })

    it("should error forbidden", async() => {
      isGuardPass = false
      const orderDto = new PlaylistTrackReOrderDto()
      orderDto.from = 0
      orderDto.to = 3
      await request(app.getHttpServer())
        .patch(`/playlists/${playlistId}/tracks`)
        .send(orderDto)
        .expect(403)
    })
  })
  
  describe("reset", () => {

    let playlists: PlayListResponseDto[] = []
    let playlistName = "Happy New Year"
    let trackIds = ["track-uuid-001", "track-uuid-002", "track-uuid-003", "track-uuid-004"]
    let addDto: PlaylistTrackDto
    let playlistId: string

    beforeEach(async() => {
      playlistCreateDto.name = playlistName
      await request(app.getHttpServer())
        .post('/playlists').send(playlistCreateDto)
        .expect(201)

      await request(app.getHttpServer())
        .get('/playlists')
        .expect(200)
        .expect(res => {
          playlists = [...res.body]
        })

      playlistId = playlists[0].id

      addDto = new PlaylistTrackDto()
      for (let trackId of trackIds) {
        addDto.id = trackId
        await request(app.getHttpServer())
          .post(`/playlists/${playlistId}/tracks`).send(addDto)
          .expect(201)
      }
    })

    it("should reset", async() => {
      // expect playlist has 4 track
      let res = await request(app.getHttpServer())
        .get(`/playlists/${playlistId}`)
        .expect(200)
      let playlist = res.body
      expect(playlist.trackIds).length(4)

      // act
      await request(app.getHttpServer())
        .delete(`/playlists/${playlistId}/tracks`)
        .expect(204)

      // expect playlist empty
      res = await request(app.getHttpServer())
        .get(`/playlists/${playlistId}`)
        .expect(200)
      playlist = res.body
      expect(playlist.trackIds).length(0)
    })

    it("should error not found", async () => {
      await request(app.getHttpServer())
        .delete(`/playlists/playlistId/tracks`)
        .expect(404)
    })

    it("should error on gruad", async () => {
      isGuardPass = false
      await request(app.getHttpServer())
        .delete(`/playlists/${playlistId}/tracks`)
        .expect(403)
    })
  })
})