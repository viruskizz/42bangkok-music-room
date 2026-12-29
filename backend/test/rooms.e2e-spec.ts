import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ExecutionContext, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { JwtAuthGuard } from '../src/auth/guards/jwt-auth.guard.js';
import { RoomsController } from '../src/rooms/controllers/rooms.controller.js';
import { RoomsService } from '../src/rooms/services/rooms.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Room } from '../src/rooms/entities/room.entity.js';
import { RoomMember } from '../src/rooms/entities/room-member.entity.js';
import { RoomTrack } from '../src/rooms/entities/room-track.entity.js';
import { User } from '../src/users/entities/user.entity.js';
import { Track } from '../src/tracks/entities/track.entity.js';
import { DataSource } from 'typeorm';
import { CreateRoomDto } from '../src/rooms/dto/create-room.dto.js';
import { UsersModule } from '../src/users/users.module.js';
import { TracksModule } from '../src/tracks/tracks.module.js';
import { RoomsMembersService } from '../src/rooms/services/rooms-members.service.js';
import { RoomsTracksService } from '../src/rooms/services/rooms-tracks.service.js';
import { ResponseRoomDto } from '../src/rooms/dto/response-room.dto.js';
import { UpdateRoomDto } from '../src/rooms/dto/update-room.dto.js';


describe('RoomsController (e2e)', () => {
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
      controllers: [RoomsController],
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

  describe('/rooms (POST)', () => {

    let user: User

    beforeEach(async() => {
      user = await dataSource.getRepository<User>(User)
        .save(User.create('user@testing.abc', 'password'))
      activeUserId = user.id
    })

    it('should created room success', () => {
      const createRoomDto = new CreateRoomDto()
      createRoomDto.title = "42Bangkok"
      
      return request(app.getHttpServer())
        .post('/rooms').send(createRoomDto)
        .expect(201)
        .expect(res => {
          const room: ResponseRoomDto = res.body
          expect(room.title).eq(createRoomDto.title)
          expect(room.owner).eq(user.id)
          expect(room.members).length(1)
          expect(room.members[0].id).eq(user.id)
          expect(room.tracks).length(0)
        })
    })

    it('should error Dto', async() => {
      const createRoomDto = new CreateRoomDto()
      
      return request(app.getHttpServer())
        .post('/rooms').send(createRoomDto)
        .expect(400)
    })

    it('should error User not found', async() => {
      const createRoomDto = new CreateRoomDto()
      createRoomDto.title = "42Bangkok"
      activeUserId = 'fake-user-uuid'
      
      return request(app.getHttpServer())
        .post('/rooms').send(createRoomDto)
        .expect(404)
    })

    it('should error duplicate', async() => {
      const createRoomDto = new CreateRoomDto()
      createRoomDto.title = "42Bangkok"
      
      await request(app.getHttpServer())
        .post('/rooms').send(createRoomDto)
        .expect(201)
      
      await request(app.getHttpServer())
        .post('/rooms').send(createRoomDto)
        .expect(409)
    })
  })

  describe('/rooms (Patch)', () => {
    let user: User
    let createRoomDto = new CreateRoomDto()
    let room: ResponseRoomDto

    beforeEach(async() => {
      user = await dataSource.getRepository<User>(User)
        .save(User.create('user@testing.abc', 'password'))
      activeUserId = user.id

      createRoomDto.title = "42Bangkok"
      await request(app.getHttpServer())
        .post('/rooms').send(createRoomDto)
        .expect(201)
        .expect(res => room = res.body)
    })

    it('should update', async() => {
      createRoomDto.title = "Update title"
      createRoomDto.genre = "Rock"

      await request(app.getHttpServer())
        .patch(`/rooms/${room?.id}`).send(createRoomDto)
        .expect(200)
        .expect(res => {
          const room: ResponseRoomDto = res.body
          expect(room.title).eq("Update title")
          expect(room.genre).eq("Rock")
        })
    })

    it('should error Dto', async() => {
      await request(app.getHttpServer())
        .patch(`/rooms/${room?.id}`).send(new UpdateRoomDto())
        .expect(400)
    })

    it('should error not found room', async() => {
      const updateRoomDto = new UpdateRoomDto()
      updateRoomDto.title = 'update room'
      await request(app.getHttpServer())
        .patch(`/rooms/room?id`).send(updateRoomDto)
        .expect(404)
    })
  })

  describe('/rooms/{id} (Get)', () => {
    let user: User
    let createRoomDto = new CreateRoomDto()
    let room: ResponseRoomDto

    beforeEach(async() => {
      user = await dataSource.getRepository<User>(User)
        .save(User.create('user@testing.abc', 'password'))
      activeUserId = user.id

      createRoomDto.title = "42Bangkok"
      await request(app.getHttpServer())
        .post('/rooms').send(createRoomDto)
        .expect(201)
        .expect(res => room = res.body)
    })

    it('should get room', async() => {
      await request(app.getHttpServer())
        .get(`/rooms/${room.id}`)
        .expect(200)
    })

    it('should error not found', async() => {
      await request(app.getHttpServer())
        .get(`/rooms/room`)
        .expect(404)
    })
  })

  describe('/rooms (Get)', () => {
    it('should return empty', async() => {
      let user = await dataSource.getRepository<User>(User)
        .save(User.create('user@testing.abc', 'password'))
      activeUserId = user.id
      await request(app.getHttpServer())
        .get('/rooms')
        .expect(200)
        .expect(res => {
          expect(res.body).length(0)
        })
    })

  })

  describe('/rooms/{id} (Delete)', () => {
    let user: User
    let createRoomDto: CreateRoomDto
    let room: Room

    beforeEach(async() => {
      user = await dataSource.getRepository<User>(User)
        .save(User.create('user@testing.abc', 'password'))
      activeUserId = user.id

      createRoomDto = new CreateRoomDto()
      createRoomDto.title = "42Bangkok"
      await request(app.getHttpServer())
        .post('/rooms').send(createRoomDto)
        .expect(201)
        .expect(res => room = res.body)
    })

    it('should delete', async() => {
      await request(app.getHttpServer())
        .delete(`/rooms/${room.id}`)
        .expect(204)

      const roomRemove = await dataSource.getRepository<Room>(Room)
        .findOne({where: {id: room.id}, withDeleted: true})
      expect(roomRemove!.id).eq(room.id)
    })

    it('should error forbidden', async() => {
      let newUser = await dataSource.getRepository<User>(User)
        .save(User.create('new-user@testing.abc', 'password'))
      activeUserId = newUser.id

      await request(app.getHttpServer())
        .delete(`/rooms/${room.id}`)
        .expect(403)
    })

    it('should error not found room', async() => {
      await request(app.getHttpServer())
        .delete(`/rooms/{room.id}`)
        .expect(404)
    })
  })

  afterEach(async () => {
    await app.close();
    if (dataSource?.isInitialized) {
      await dataSource.destroy()
    }
  });
});
