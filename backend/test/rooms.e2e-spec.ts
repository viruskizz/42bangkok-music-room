import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ExecutionContext } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { RoomCreateDto } from '../src/rooms/dto/create-room.dto.js';
import { JwtAuthGuard } from '../src/auth/guards/jwt-auth.guard.js';
import { RoomsController } from '../src/rooms/rooms.controller.js';
import { RoomsService } from '../src/rooms/services/rooms.service.js';
import { I_ROOMS_REPOSITORY, IRoomsRepository } from '../src/rooms/repositories/rooms.repository.js';
import { InMemoryRoomsRepository } from '../src/rooms/repositories/in-memory-rooms.repository.js';
import { RoomUpdateDto } from '../src/rooms/dto/update-room.js';
import { RoomResponseDto } from '../src/rooms/dto/room-response.dto.js';


describe('RoomsController (e2e)', () => {
  let app: INestApplication<App>;
  let service: RoomsService;
  let repo: IRoomsRepository

  let activeUserId: string = 'test-user'

  beforeEach(async () => {
    activeUserId = 'test-user'
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [RoomsController],
      providers: [
        RoomsService,
        {
          provide: I_ROOMS_REPOSITORY,
          useClass: InMemoryRoomsRepository
        }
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
    repo = moduleFixture.get<IRoomsRepository>(I_ROOMS_REPOSITORY)
    service = moduleFixture.get<RoomsService>(RoomsService)
    await app.init();
  });

  describe('/rooms (POST)', () => {

    it('should created room success', () => {
      const roomCreateDto = new RoomCreateDto()
      roomCreateDto.name = "Hello 42Bangkok"
      return request(app.getHttpServer())
        .post('/rooms').send(roomCreateDto)
        .expect(201)
        .expect(res => {
          expect(res.body.name).eq(roomCreateDto.name)
        })
    });

    it('should error Conflict with user already in some room', async () => {
      const roomCreateDto = new RoomCreateDto()
      roomCreateDto.name = "test room name"
      await repo.create(activeUserId, roomCreateDto)

      return request(app.getHttpServer())
        .post('/rooms').send(roomCreateDto)
        .expect(409)
    })
  })

  describe('/rooms (PATCH)', () => {

    let existingRoomResponse: RoomResponseDto
    let roomCreateDto: RoomCreateDto
    let roomUpdate: RoomUpdateDto

    beforeEach(async () => {
      roomCreateDto = new RoomCreateDto()
      roomCreateDto.name = "test room name"
      await request(app.getHttpServer())
        .post('/rooms').send(roomCreateDto)
        .expect(201)
        .expect(res => {
          expect(res.body.name).eq(roomCreateDto.name)
          existingRoomResponse = res.body
        })
    })

    it('should update', async () => {
      roomUpdate = new RoomUpdateDto()
      const updateName = "test name update"
      roomUpdate.name = updateName

      return request(app.getHttpServer())
        .patch(`/rooms/${existingRoomResponse.id}`).send(roomUpdate)
        .expect(200)
        .expect(res => {
          expect(res.body.name).eq(updateName)
        })
    })

    it('should error not found', async () => {
      roomUpdate = new RoomUpdateDto()
      const updateName = "test name update"
      roomUpdate.name = updateName

      return request(app.getHttpServer())
        .patch(`/rooms/fake-room-uuid`).send(roomUpdate)
        .expect(404)
    })

    it('should error forbidden', async () => {
      roomUpdate = new RoomUpdateDto()
      const updateName = "test name update"
      roomUpdate.name = updateName
      activeUserId = 'new-user-uuid'

      await request(app.getHttpServer())
        .patch(`/rooms/${existingRoomResponse.id}`).send(roomUpdate)
        .expect(403)
    })

  })

  describe('/rooms (GET)', () => {

    let existingRoomResponse: RoomResponseDto
    let roomCreateDto: RoomCreateDto

    beforeEach(async () => {
      roomCreateDto = new RoomCreateDto()
      roomCreateDto.name = "test room name"
      await request(app.getHttpServer())
        .post('/rooms').send(roomCreateDto)
        .expect(201)
        .expect(res => {
          expect(res.body.name).eq(roomCreateDto.name)
          existingRoomResponse = res.body
        })
    })

    it('should get room', async () => {

      return request(app.getHttpServer())
        .get(`/rooms/${existingRoomResponse.id}`)
        .expect(200)
        .expect(res => {
          expect(res.body.id).eq(existingRoomResponse.id)
          expect(res.body.name).eq(roomCreateDto.name)
        })
    })

    it('should error not found', async () => {

      return request(app.getHttpServer())
        .get(`/rooms/fake-room-uuid`)
        .expect(404)
    })
  })

  describe('/rooms (GET ? Query)', () => {

    const user1 = 'user_uuid_1'
    const user2 = 'user_uuid_2'
    const user3 = 'user_uuid_3'
    const user4 = 'user_uuid_4'
    const user5 = 'user_uuid_5'

    const datas = [
      {
        owner: user1,
        name: 'Room of user1',
        genre: 'Rock'
      },
      {
        owner: user2,
        name: 'Room of user2',
        genre: 'Pop'
      },
      {
        owner: user3,
        name: 'Room of user3',
      },
      {
        owner: user5,
        name: 'Room of user3',
        genre: 'Pop'
      }
    ]

    beforeEach(async () => {
      for (let data of datas) {
        const roomCreate = new RoomCreateDto()
        roomCreate.name = data.name
        roomCreate.genre = data?.genre
        await repo.create(data.owner, roomCreate)
      }
    })

    it('should found room with query by user', async () => {
      await request(app.getHttpServer())
        .get(`/rooms?member=${user1}`)
        .expect(200)
        .expect(res => {
          const rooms: RoomResponseDto[] = [...res.body]
          expect(rooms).length(1)
          expect(rooms[0].owner).eq(user1)
          expect(rooms[0].members).include(user1)
        })
    })

    it('should empty when member not found', async () => {
      await request(app.getHttpServer())
        .get(`/rooms?member=${user4}`)
        .expect(200)
        .expect(res => expect(res.body).length(0))
    })

    it('should empty when genre not found', async () => {
      await request(app.getHttpServer())
        .get(`/rooms?genre=Dance`)
        .expect(200)
        .expect(res => expect(res.body).length(0))
    })

    it('should get room by genre', async () => {
      await request(app.getHttpServer())
        .get(`/rooms?genre=Pop`)
        .expect(200)
        .expect(res => {
          expect(res.body).length(2)
          expect(res.body[1].owner).eq(user5)
        })
    })
  })

  describe('/rooms/:id/join (POST)', () => {

    let roomCreateDto: RoomCreateDto
    let existingRoom: RoomResponseDto

    beforeEach(async () => {
      roomCreateDto = new RoomCreateDto()
      roomCreateDto.name = "test room name"
      await request(app.getHttpServer())
        .post('/rooms').send(roomCreateDto)
        .expect(201)
        .expect(res => {
          expect(res.body.name).eq(roomCreateDto.name)
          existingRoom = res.body
        })
    })

    it('should error conflict because join user is owner', async () => {
      await request(app.getHttpServer())
        .post(`/rooms/${existingRoom.id}/join`)
        .expect(409)
    })

    it('should join room', async () => {

      activeUserId = 'new-user-uuid'

      await request(app.getHttpServer())
        .post(`/rooms/${existingRoom.id}/join`)
        .expect(200)
    })

    it('should error not found with wrong room id', async () => {
      activeUserId = 'new-user-uuid'
      
      await request(app.getHttpServer())
        .post(`/rooms/wrong-room-id/join`)
        .expect(404)
    })

    it('shoud error external', async () => {
      activeUserId = 'new-user-uuid'
      vi.spyOn(repo, 'join').mockResolvedValue(undefined)

      await request(app.getHttpServer())
        .post(`/rooms/${existingRoom.id}/join`)
        .expect(500)
    })
  })

  describe('/rooms/:id/leave (POST)', () => {
    let roomCreateDto: RoomCreateDto
    let existingRoom: RoomResponseDto

    beforeEach(async () => {
      roomCreateDto = new RoomCreateDto()
      roomCreateDto.name = "test room name"
      await request(app.getHttpServer())
        .post('/rooms').send(roomCreateDto)
        .expect(201)
        .expect(res => {
          expect(res.body.name).eq(roomCreateDto.name)
          existingRoom = res.body
        })
    })

    it('should leave room successed with status 204', async () => {
      await request(app.getHttpServer())
        .post(`/rooms/${existingRoom.id}/leave`)
        .expect(204)
    })

    it('should error conflict if user not is member', async () => {

      activeUserId = 'new-user-uuid'

      await request(app.getHttpServer())
        .post(`/rooms/${existingRoom.id}/leave`)
        .expect(409)
    })

    it('should error not found with wrong room id', async () => {

      await request(app.getHttpServer())
        .post(`/rooms/wrong-room-uuid/leave`)
        .expect(404)
    })

    it('should internal error', async () => {

      vi.spyOn(repo, 'leave').mockResolvedValue(undefined)

      await request(app.getHttpServer())
        .post(`/rooms/${existingRoom.id}/leave`)
        .expect(500)
    })

  })

  describe('/rooms/:id (DELETE)', () => {

    let roomCreateDto: RoomCreateDto
    let existingRoom: RoomResponseDto

    beforeEach(async () => {
      roomCreateDto = new RoomCreateDto()
      roomCreateDto.name = "test room name"
      await request(app.getHttpServer())
        .post('/rooms').send(roomCreateDto)
        .expect(201)
        .expect(res => {
          expect(res.body.name).eq(roomCreateDto.name)
          existingRoom = res.body
        })
    })

    it('should delete room', async () => {
      await request(app.getHttpServer())
        .delete(`/rooms/${existingRoom.id}`)
        .expect(204)
    })

    it('should error not found', async () => {
      await request(app.getHttpServer())
        .delete(`/rooms/fake-room-uuid`)
        .expect(404)
    })

    it('should error forbidden', async () => {
      activeUserId = 'new-user-uuid'

      await request(app.getHttpServer())
        .delete(`/rooms/${existingRoom.id}`)
        .expect(403)
    })

    it('should error internal', async () => {
      vi.spyOn(repo, 'delete').mockResolvedValue(false)

      await request(app.getHttpServer())
        .delete(`/rooms/${existingRoom.id}`)
        .expect(500)
    })
  })

  afterEach(async () => {
    await app.close();
  });
});
