import { ExecutionContext, INestApplication, ValidationPipe } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Room } from "../src/rooms/entities/room.entity.js";
import { RoomMember } from "../src/rooms/entities/room-member.entity.js";
import { RoomTrack } from "../src/rooms/entities/room-track.entity.js";
import { User } from "../src/users/entities/user.entity.js";
import { Track } from "../src/tracks/entities/track.entity.js";
import { UsersModule } from "../src/users/users.module.js";
import { TracksModule } from "../src/tracks/tracks.module.js";
import { RoomsMembersController } from "../src/rooms/controllers/rooms-members.controller.js";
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


describe('RoomsMembersController (e2e)', () => {

  let app: INestApplication<App>;
  let dataSource: DataSource;
  let activeUserId: string;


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
      controllers: [RoomsMembersController, RoomsController],
      providers: [
        RoomsService, RoomsMembersService, RoomsTracksService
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

  describe('/rooms/{id}/members (Post)', () => {

    let owner: User
    let joiner: User
    let room: ResponseRoomDto
    let createRoomDto: CreateRoomDto

    beforeEach(async () => {
      owner = await dataSource.getRepository(User)
        .save(User.create('owner@testing.abc', 'password'))
      
      joiner = await dataSource.getRepository(User)
        .save(User.create('joiner@testing.abc', 'password'))
      
      activeUserId = owner.id

      createRoomDto = new CreateRoomDto()
      createRoomDto.title = '42Bangkok'

      await request(app.getHttpServer())
        .post('/rooms').send(createRoomDto)
        .expect(201)
        .expect(res => room = res.body)
    })

    it('should join', async() => {
      activeUserId = joiner.id

      await request(app.getHttpServer())
        .post(`/rooms/${room.id}/members`)
        .expect(201)

      await request(app.getHttpServer())
        .get(`/rooms/${room.id}`)
        .expect(200)
        .expect(res => room = res.body)

      expect(room.members).length(2)
      const ids = room.members.map(u => u.id)
      expect(ids).include(owner.id)
      expect(ids).include(joiner.id)
    })

    it('should error room', async() => {
      activeUserId = joiner.id

      await request(app.getHttpServer())
        .post(`/rooms/roomid/members`)
        .expect(400)
    })

    it('should error user', async() => {
      activeUserId = 'fake-user-uuid'

      await request(app.getHttpServer())
        .post(`/rooms/roomid/members`)
        .expect(404)
    })

    it('should error duplicate user', async() => {
      activeUserId = owner.id

      await request(app.getHttpServer())
        .post(`/rooms/roomid/members`)
        .expect(400)
    })
  })

  describe('/rooms/{id}/members/{id} (Delete)', () => {
    let owner: User
    let joiner: User
    let room: ResponseRoomDto
    let createRoomDto: CreateRoomDto

    beforeEach(async () => {
      owner = await dataSource.getRepository(User)
        .save(User.create('owner@testing.abc', 'password'))
      
      joiner = await dataSource.getRepository(User)
        .save(User.create('joiner@testing.abc', 'password'))
      
      activeUserId = owner.id

      createRoomDto = new CreateRoomDto()
      createRoomDto.title = '42Bangkok'

      await request(app.getHttpServer())
        .post('/rooms').send(createRoomDto)
        .expect(201)
        .expect(res => room = res.body)

      activeUserId = joiner.id
      await request(app.getHttpServer())
        .post(`/rooms/${room.id}/members`)
        .expect(201)
    })

    it('should delete', async() => {
      await request(app.getHttpServer())
        .get(`/rooms/${room.id}`)
        .expect(200)
        .expect(res => expect(res.body.members).length(2))

      activeUserId = joiner.id

      await request(app.getHttpServer())
        .delete(`/rooms/${room.id}/members`)
        .expect(204)

      await request(app.getHttpServer())
        .get(`/rooms/${room.id}`)
        .expect(200)
        .expect(res => expect(res.body.members).length(1))

      // let check soft remove
      let roomMember = await dataSource.getRepository(RoomMember)
        .findOne({where: {memberId: joiner.id}, withDeleted: true})
      
      expect(roomMember).toBeDefined()
      expect(roomMember).toBeInstanceOf(RoomMember)
    })

    it('should error not found user', async() => {
      activeUserId = "fake-user-uuid"

      await request(app.getHttpServer())
        .delete(`/rooms/${room.id}/members`)
        .expect(404)
    })

    it('should error not found room', async() => {
      activeUserId = joiner.id

      await request(app.getHttpServer())
        .delete(`/rooms/{room.id}/members`)
        .expect(404)
    })
  })

})