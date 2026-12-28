import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  NotFoundException
} from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Room } from '../entities/room.entity.js';
import { DataSource, type Repository } from 'typeorm';
import { RoomMember } from '../entities/room-member.entity.js';
import { RoomsMembersService } from './rooms-members.service.js';
import { User } from '../../users/entities/user.entity.js';
import { RoomTrack } from '../entities/room-track.entity.js';
import { UsersService } from '../../users/users.service.js';


describe('RoomsMembersService', () => {
  let service: RoomsMembersService;
  let dataSource: DataSource;
  let roomRepo: Repository<Room>
  let memberRepo: Repository<RoomMember>
  let userRepo: Repository<User>

  const createUser = (email: string, password: string) => {
    const user = new User()
    user.email = email
    user.password = password
    return user
  }
  const createRoom = (title: string, userId: string) => {
    const room = new Room()
    room.createdBy = userId
    room.updatedBy = userId
    room.owner = userId
    room.title = title
    return room
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          entities: [Room, RoomMember, RoomTrack, User],
          synchronize: true,
          dropSchema: true
        }),
        TypeOrmModule.forFeature([Room, RoomMember, RoomTrack, User])
      ],
      providers: [RoomsMembersService, UsersService]
    }).compile();

    service = module.get<RoomsMembersService>(RoomsMembersService);
    dataSource = module.get<DataSource>(DataSource);
    roomRepo = dataSource.getRepository(Room)
    memberRepo = dataSource.getRepository(RoomMember)
    userRepo = dataSource.getRepository(User)
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  afterEach(async () => {
    if (dataSource?.isInitialized) {
      await dataSource.destroy()
    }
  })

  describe('join', () => {
    let room: Room
    let owner: User
    let users: User[]

    beforeEach(async () => {
      owner = await userRepo.save(createUser('owner@test.abc', 'password'))
      room = await roomRepo.save(createRoom('testing-room', owner.id))
      users = []
      for (let i = 1; i <= 10; i++) {
        let user = createUser(`user-${i}@test.abc`, 'password')
        users.push(await userRepo.save(user))
      }
    })

    it('should error bad request with fake roomId', async () => {
      await expect(service.join("fake-roomId", users[0].id)).rejects
        .toBeInstanceOf(BadRequestException)
    })

    it('should error not found with fake userId', async () => {
      await expect(service.join(room.id, "fake-userId")).rejects
        .toBeInstanceOf(NotFoundException)
    })

    it('should joined', async() => {
      expect(await service.join(room.id, users[0].id)).toBeUndefined()
    })

    it('should error conflict when duplicate user in same room', async() => {
      expect(await service.join(room.id, users[0].id)).toBeUndefined()
      await expect(service.join(room.id, users[0].id)).rejects
        .toBeInstanceOf(BadRequestException)
    })

    it('should rejoin', async() => {
      // join
      expect(await service.join(room.id, users[0].id)).toBeUndefined()
      
      // leave
      expect(await service.leave(room.id, users[0].id)).toBeUndefined()
      expect(await memberRepo.find({where: {roomId: room.id}})).length(0)
      expect(await memberRepo.find({where: {roomId: room.id}, withDeleted: true})).length(1)

      // rejoin
      expect(await service.join(room.id, users[0].id)).toBeUndefined()
      expect(await memberRepo.find({where: {roomId: room.id}})).length(1)
      // expect not restore deleted member
      expect(await memberRepo.find({where: {roomId: room.id}, withDeleted: true})).length(2)
    })
  })

  describe('leave', () => {

    let room: Room
    let owner: User
    let users: User[]

    beforeEach(async () => {
      owner = await userRepo.save(createUser('owner@test.abc', 'password'))
      room = await roomRepo.save(createRoom('testing-room', owner.id))
      users = []
      for (let i = 1; i <= 10; i++) {
        let user = createUser(`user-${i}@test.abc`, 'password')
        users.push(await userRepo.save(user))
      }
    })

    it('should error not found', async () => {
      await expect(service.leave(room.id, users[0].id)).rejects
        .toBeInstanceOf(NotFoundException)
    })

    it('should remove', async() => {
      expect(await service.join(room.id, users[0].id)).toBeUndefined()
      expect(await service.leave(room.id, users[0].id)).toBeUndefined()

      expect(await memberRepo.find({where: {roomId: room.id}})).length(0)
      const roomMembers = await memberRepo.find({where: {roomId: room.id}, withDeleted: true})
      expect(roomMembers).length(1)
    })
  })
});
