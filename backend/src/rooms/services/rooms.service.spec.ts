import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException
} from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Room } from '../entities/room.entity.js';
import { RoomsService } from './rooms.service.js';
import { DataSource, type Repository } from 'typeorm';
import { RoomMember } from '../entities/room-member.entity.js';
import { RoomTrack } from '../entities/room-track.entity.js';
import { CreateRoomDto } from '../dto/create-room.dto.js';
import { ResponseRoomDto } from '../dto/response-room.dto.js';
import { UpdateRoomDto } from '../dto/update-room.dto.js';
import { QueryRoomDto } from '../dto/query-room.dto.js';
import { UsersService } from '../../users/users.service.js';
import { RoomsMembersService } from './rooms-members.service.js';
import { User } from '../../users/entities/user.entity.js';
import { TracksService } from '../../tracks/tracks.service.js';
import { Track } from '../../tracks/entities/track.entity.js';


describe('RoomsService', () => {
  let service: RoomsService;
  let dataSource: DataSource;
  let roomRepo: Repository<Room>
  let userRepo: Repository<User>
  let memberRepo: Repository<RoomMember>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          entities: [Room, RoomMember, RoomTrack, User, Track],
          synchronize: true,
          dropSchema: true
        }),
        TypeOrmModule.forFeature([Room, RoomMember, RoomTrack, User, Track])
      ],
      providers: [RoomsService, UsersService, RoomsMembersService, TracksService]
    }).compile();

    service = module.get<RoomsService>(RoomsService);
    dataSource = module.get<DataSource>(DataSource);
    roomRepo = dataSource.getRepository(Room)
    userRepo = dataSource.getRepository(User)
    memberRepo = dataSource.getRepository(RoomMember)
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  afterEach(async () => {
    if (dataSource?.isInitialized) {
      await dataSource.destroy()
    }
  })

  describe('create', () => {

    let owner: User
    let title = "Funny"
    let createRoomDto: CreateRoomDto

    beforeEach(async () => {
      createRoomDto = new CreateRoomDto()
      owner = await userRepo.save(User.create('owner@test.abc', 'password'))
    })

    it('should be create', async () => {
      createRoomDto.title = title

      const room = await service.create(createRoomDto, owner.id)

      // test member must create one
      const members = await memberRepo.findBy({})
      expect(members).length(1)
      expect(members[0].roomId).eq(room.id)
      expect(members[0].memberId).eq(room.owner)

      expect(room).toBeInstanceOf(ResponseRoomDto)
      expect(room.id).toBeDefined()
      expect(room.createdBy).eq(owner.id)
      expect(room.updatedBy).eq(owner.id)
      expect(room.owner).eq(owner.id)
      expect(room.description).toBeNull()
      expect(room.genre).toBeNull()
      expect(room.title).eq(title)
      
      // Bussiness logic: owner must be in members when create
      expect(room.members).length(1)
      expect(room.members[0].id).eq(owner.id)

      expect(room.tracks).length(0)
    })

    it('should be error duplicate owner', async () => {
      createRoomDto.title = title
      expect(await service.create(createRoomDto, owner.id))
        .toBeInstanceOf(ResponseRoomDto)

      await expect(service.create(createRoomDto, owner.id)).rejects
        .toBeInstanceOf(ConflictException)
    })

    it('should be create duplicate owner is deleted', async () => {
      createRoomDto.title = title
      const room = await service.create(createRoomDto, owner.id)
      expect(room).toBeInstanceOf(ResponseRoomDto)

      expect(await service.remove(room.id, owner.id)).toBeUndefined()
      expect(await service.create(createRoomDto, owner.id))
        .toBeInstanceOf(ResponseRoomDto)
    })
  })

  describe('update', () => {

    let owner: User
    let title = "Funny"
    let createRoomDto: CreateRoomDto
    let room: ResponseRoomDto
    let updateRoomDto: UpdateRoomDto

    beforeEach(async () => {
      createRoomDto = new CreateRoomDto()
      owner = await userRepo.save(User.create('owner@test.abc', 'password'))
      createRoomDto.title = title
      room = await service.create(createRoomDto, owner.id)
    })

    it('should update', async () => {
      const newTitle = "90's Music"
      const newDesc = "description for the room"
      updateRoomDto = new UpdateRoomDto()
      updateRoomDto.title = newTitle
      updateRoomDto.description = newDesc

      room = await service.update(room.id, updateRoomDto, owner.id)
      expect(room.title).eq(newTitle)
      expect(room.description).eq(newDesc)
      expect(room.updatedBy).eq(owner.id)
      expect(room.genre).toBeNull()
    })
  })

  describe('remove', () => {

    let owner: User
    let title = "Funny"
    let createRoomDto: CreateRoomDto
    let room: ResponseRoomDto

    beforeEach(async () => {
      createRoomDto = new CreateRoomDto()
      owner = await userRepo.save(User.create('owner@test.abc', 'password'))
      createRoomDto.title = title
      room = await service.create(createRoomDto, owner.id)
    })

    it('should remove', async () => {
      let room = await service.findOneByOwner(owner.id)
      expect(room).toBeInstanceOf(ResponseRoomDto)

      await service.remove(room.id, owner.id)
      await expect(service.findOneByOwner(owner.id)).rejects
        .toBeInstanceOf(NotFoundException)

      const roomRemove = await roomRepo.findOne({ where: { owner: owner.id }, withDeleted: true })
      if (!roomRemove) throw new Error()
      expect(roomRemove.deletedAt).toBeDefined()
      expect(roomRemove.deletedBy).eq(owner.id)
      expect(roomRemove.updatedBy).eq(owner.id)
      expect(roomRemove.members).length(1)
    })

    it('should error forbidden', async() => {
      let newUser = await userRepo.save(User.create('new-user@testing.abc', 'password'))
      let room = await service.findOneByOwner(owner.id)

      await expect(service.remove(room.id, newUser.id)).rejects
        .toBeInstanceOf(ForbiddenException)
    })
  })

  describe('findAll', () => {
    beforeEach(async () => {
      for (let i = 1; i <= 200; i++) {
        let user = await userRepo.save(User.create(`user-${i}@testing.abc`, 'password'))
        await roomRepo.save(
          Room.create(
            user.id, 
            {
              title: `title-${i}`, 
              genre: i % 20 ? undefined : 'Rock'
            }))
      }
    })

    it('should find limit 20', async () => {
      expect(await service.findAll()).length(20)
    })

    it('should find size 50', async () => {
      const query = new QueryRoomDto()
      query.size = 50
      expect(await service.findAll(query)).length(50)
    })

    it('should find 30 - 60', async () => {
      const query = new QueryRoomDto()
      query.size = 30
      query.page = 2
      let rooms = await service.findAll(query)
      expect(rooms).length(30)
    })

    it('should find genre', async () => {
      const query = new QueryRoomDto()
      query.genre = "Rock"
      expect(await service.findAll(query)).length(10)
    })
  })

});
