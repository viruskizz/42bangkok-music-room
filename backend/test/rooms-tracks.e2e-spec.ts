import { ConflictException, ExecutionContext, INestApplication, ValidationPipe } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Room } from "../src/rooms/entities/room.entity.js";
import { RoomMember } from "../src/rooms/entities/room-member.entity.js";
import { RoomTrack } from "../src/rooms/entities/room-track.entity.js";
import { User } from "../src/users/entities/user.entity.js";
import { Track } from "../src/tracks/entities/track.entity.js";
import { UsersModule } from "../src/users/users.module.js";
import { TracksModule } from "../src/tracks/tracks.module.js";
import { RoomsService } from "../src/rooms/services/rooms.service.js";
import { RoomsMembersService } from "../src/rooms/services/rooms-members.service.js";
import { RoomsTracksService } from "../src/rooms/services/rooms-tracks.service.js";
import { JwtAuthGuard } from "../src/auth/guards/jwt-auth.guard.js";
import { DataSource } from "typeorm";
import { App } from "supertest/types.js";
import { RoomsController } from "../src/rooms/controllers/rooms.controller.js";
import { ResponseRoomDto } from "../src/rooms/dto/response-room.dto.js";
import { CreateRoomDto } from "../src/rooms/dto/create-room.dto.js";
import request from 'supertest';
import { RoomsTracksController } from "../src/rooms/controllers/rooms-tracks.controller.js";
import { ROOM_TRACKS_OPTIONS } from "../src/rooms/services/rooms-tracks-token.js";


describe('RoomsMembersController (e2e)', () => {

  let app: INestApplication<App>;
  let dataSource: DataSource;
  let activeUserId: string;
  let roomsTracksService: RoomsTracksService
  const gap = 2 ** 8
  const minGap = 1


  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          entities: [Room, RoomMember, RoomTrack, User, Track],
          synchronize: true,
          dropSchema: true
        }),
        TypeOrmModule.forFeature([Room, RoomMember, RoomTrack, User, Track]),
        UsersModule,
        TracksModule,
      ],
      controllers: [RoomsTracksController, RoomsController],
      providers: [
        RoomsService, RoomsMembersService, RoomsTracksService,
        {
          provide: ROOM_TRACKS_OPTIONS,
          useValue: { gap, minGap }
        },
      ]
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate(context: ExecutionContext) {
          context.switchToHttp().getRequest().user = { id: activeUserId }
          return true
        }
      })
      .compile();

    app = moduleFixture.createNestApplication();
    dataSource = moduleFixture.get<DataSource>(DataSource);
    roomsTracksService = moduleFixture.get<RoomsTracksService>(RoomsTracksService)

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

    await app.init();
  });

  afterEach(async () => {
    await app.close();
    if (dataSource?.isInitialized) {
      await dataSource.destroy()
    }
  });

  describe('/rooms/{id}/tracks (Post)', () => {

    let owner: User
    let room: ResponseRoomDto
    let createRoomDto: CreateRoomDto
    let tracks: Track[]

    beforeEach(async () => {
      owner = await dataSource.getRepository(User)
        .save(User.create('owner@testing.abc', 'password'))

      activeUserId = owner.id

      createRoomDto = new CreateRoomDto()
      createRoomDto.title = '42Bangkok'

      await request(app.getHttpServer())
        .post('/rooms').send(createRoomDto)
        .expect(201)
        .expect(res => room = res.body)

      tracks = []
      for (let i = 1; i <= 10; i++) {
        const title = `title-${i}`
        const src = `http://tracks/${title}`
        const track = await dataSource.getRepository(Track)
          .save(Track.create(owner.id, { title, src }))
        tracks.push(track)
      }
    })

    it('should add', async () => {
      expect(room.tracks).length(0)

      await request(app.getHttpServer())
        .post(`/rooms/${room.id}/tracks/${tracks[0].id}`)
        .expect(201)

      await request(app.getHttpServer())
        .get(`/rooms/${room.id}`)
        .expect(200)
        .expect(res => room = res.body)

      expect(room.tracks).length(1)
    })

    it('should error duplicate', async () => {
      await request(app.getHttpServer())
        .post(`/rooms/${room.id}/tracks/${tracks[0].id}`)
        .expect(201)

      await request(app.getHttpServer())
        .post(`/rooms/${room.id}/tracks/${tracks[0].id}`)
        .expect(400)
    })

    it('should error room', async () => {
      await request(app.getHttpServer())
        .post(`/rooms/{room.id}/tracks/${tracks[0].id}`)
        .expect(400)
    })

    it('should error not found track', async () => {
      await request(app.getHttpServer())
        .post(`/rooms/${room.id}/tracks/{tracks[0].id}`)
        .expect(404)
    })

    it('should error not found user', async () => {
      activeUserId = 'fack-user-uuid'
      await request(app.getHttpServer())
        .post(`/rooms/${room.id}/tracks/${tracks[0].id}`)
        .expect(404)
    })
  })

  describe('/rooms/{id}/tracks/{id} (Delete)', () => {

    let owner: User
    let room: ResponseRoomDto
    let createRoomDto: CreateRoomDto
    let tracks: Track[]

    beforeEach(async () => {
      owner = await dataSource.getRepository(User)
        .save(User.create('owner@testing.abc', 'password'))

      activeUserId = owner.id

      createRoomDto = new CreateRoomDto()
      createRoomDto.title = '42Bangkok'

      await request(app.getHttpServer())
        .post('/rooms').send(createRoomDto)
        .expect(201)
        .expect(res => room = res.body)

      tracks = []
      for (let i = 1; i <= 10; i++) {
        const title = `title-${i}`
        const src = `http://tracks/${title}`
        const track = await dataSource.getRepository(Track)
          .save(Track.create(owner.id, { title, src }))
        tracks.push(track)
      }
    })

    it('should deleted', async () => {
      expect(room.tracks).length(0)
      await request(app.getHttpServer())
        .post(`/rooms/${room.id}/tracks/${tracks[0].id}`)
        .expect(201)

      await request(app.getHttpServer())
        .get(`/rooms/${room.id}`)
        .expect(200)
        .expect(res => room = res.body)
      expect(room.tracks).length(1)

      await request(app.getHttpServer())
        .delete(`/rooms/${room.id}/tracks/${tracks[0].id}`)
        .expect(204)

      await request(app.getHttpServer())
        .get(`/rooms/${room.id}`)
        .expect(200)
        .expect(res => room = res.body)
      expect(room.tracks).length(0)
    })

    it('should error room', async () => {
      await request(app.getHttpServer())
        .delete(`/rooms/{room.id}/tracks/${tracks[0].id}`)
        .expect(400)
    })

    it('should error not found track', async () => {
      await request(app.getHttpServer())
        .delete(`/rooms/${room.id}/tracks/{tracks[0].id}`)
        .expect(404)
    })

    it('should error not found user', async () => {
      activeUserId = 'fake-user-uuid'
      await request(app.getHttpServer())
        .delete(`/rooms/${room.id}/tracks/${tracks[0].id}`)
        .expect(404)
    })
  })

  describe('/rooms/{id}/tracks/move (Post)', () => {
    let owner: User
    let room: ResponseRoomDto
    let createRoomDto: CreateRoomDto
    let tracks: Track[]

    beforeEach(async () => {
      owner = await dataSource.getRepository(User)
        .save(User.create('owner@testing.abc', 'password'))

      activeUserId = owner.id

      createRoomDto = new CreateRoomDto()
      createRoomDto.title = '42Bangkok'

      await request(app.getHttpServer())
        .post('/rooms').send(createRoomDto)
        .expect(201)
        .expect(res => room = res.body)

      tracks = []
      for (let i = 1; i <= 10; i++) {
        const title = `title-${i}`
        const src = `http://tracks/${title}`
        const track = await dataSource.getRepository(Track)
          .save(Track.create(owner.id, { title, src }))
        tracks.push(track)
      }

      for (let track of tracks) {
        await roomsTracksService.add(room.id, track.id, owner.id)
      }

      await request(app.getHttpServer())
        .get(`/rooms/${room.id}`)
        .expect(200)
        .expect(res => room = res.body)
    })

    it('should move', async () => {
      expect(room.tracks).length(10)

      // move last to first
      let firstTrack = room.tracks[0]
      const targetTrack = room.tracks[room.tracks.length - 1]
      await request(app.getHttpServer())
        .patch(`/rooms/${room.id}/tracks/${targetTrack.id}`)
        .query({ before: firstTrack.position })
        .expect(200)

      await request(app.getHttpServer())
        .get(`/rooms/${room.id}/tracks/${targetTrack.id}`)
        .expect(200)
        .expect(res => res.body.position === (firstTrack.position / 2))
    })

    it('should error rebalance', async() => {
      vi.spyOn(roomsTracksService, 'move').mockRejectedValue(new ConflictException())

      let firstTrack = room.tracks[0]
      const targetTrack = room.tracks[room.tracks.length - 1]
      await request(app.getHttpServer())
        .patch(`/rooms/${room.id}/tracks/${targetTrack.id}`)
        .query({ before: firstTrack.position })
        .expect(409)
    })
  })

})