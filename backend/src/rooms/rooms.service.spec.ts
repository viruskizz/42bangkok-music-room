import { Test, TestingModule } from '@nestjs/testing';
import { RoomsService } from './rooms.service.js';
import { RoomCreateDto } from './dto/room-create.dto.js';
import { RoomResponseDto } from './dto/room-response.dto.js';
import { ConflictException, ForbiddenException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { I_ROOMS_REPOSITORY, IRoomsRepository } from './repositories/rooms.repository.js';
import { RoomUpdateDto } from './dto/room-update.dto.js';
import { Room } from './models/room.model.js';
import { serialize } from 'v8';


describe('RoomsService', () => {
  let service: RoomsService;
  let repository: IRoomsRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
          RoomsService,
          {
              provide: I_ROOMS_REPOSITORY,
              useValue: {
                get: vi.fn(),
                create: vi.fn(),
                update: vi.fn(),
                filter: vi.fn(),
                join: vi.fn(),
                leave: vi.fn(),
                delete: vi.fn()
              }
          }
      ],
    }).compile();

    service = module.get<RoomsService>(RoomsService);
    repository = module.get<IRoomsRepository>(I_ROOMS_REPOSITORY)
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {

    it('should be joined room', async() => {
      vi.spyOn(repository, 'filter').mockResolvedValue([])
      vi.spyOn(repository, 'create').mockResolvedValue(new Room())

      expect(await service.createRoom('userId', new RoomCreateDto()))
        .toBeInstanceOf(RoomResponseDto)
    })

    it('should conflict when user already joined in another room', async () => {
      vi.spyOn(repository, 'filter').mockResolvedValue([new Room()])

      await expect(service.createRoom('userId', new RoomCreateDto()))
        .rejects.toBeInstanceOf(ConflictException)
    })

    it('should internal error when room is undefine', async () => {
      vi.spyOn(repository, 'filter').mockResolvedValue([])
      vi.spyOn(repository, 'create').mockResolvedValue(undefined)

      await expect(service.createRoom('userId', new RoomCreateDto()))
        .rejects.toBeInstanceOf(InternalServerErrorException)
    })
  })

  describe('update', () => {

    let ownerId = 'OWNER-ID'
    let roomCreateDto: RoomCreateDto
    let roomUpdateDto: RoomUpdateDto
    let existingRoom: Room | undefined

    beforeEach(async() => {
      // arrange
      roomCreateDto = new RoomCreateDto()
      roomCreateDto.name = 'original name'
      existingRoom = new Room()
      existingRoom.id = "room-uuid"
      existingRoom.name = "room-name"
      existingRoom.owner = ownerId
      existingRoom.members.add(ownerId)
      roomUpdateDto = new RoomUpdateDto()
    })

    it('should update room', async () => {
      if(!existingRoom) throw Error()
      vi.spyOn(repository, 'get').mockResolvedValue(existingRoom)
      existingRoom.name = "update name"
      vi.spyOn(repository, 'update').mockResolvedValue(existingRoom)

      const roomResponseDto = await service.updateRoom(existingRoom.id, roomUpdateDto, ownerId)
      expect(roomResponseDto).toBeInstanceOf(RoomResponseDto)
      expect(roomResponseDto.name).eq("update name")
      expect(repository.update).toHaveBeenCalledWith(existingRoom.id, roomUpdateDto)
    })

    it('should error not found when wrong room ID', async () => {
      vi.spyOn(repository, 'get').mockResolvedValue(undefined)

      await expect(service.updateRoom('fake_room_id', new RoomUpdateDto(), 'user_id'))
        .rejects.toBeInstanceOf(NotFoundException)
    })

    it('should error internal when room can not update', async () => {
      if (!existingRoom) throw Error()
      vi.spyOn(repository, 'get').mockResolvedValue(existingRoom)
      vi.spyOn(repository, 'update').mockResolvedValue(undefined)

      await expect(service.updateRoom(existingRoom.id, new RoomUpdateDto(), ownerId))
        .rejects.instanceOf(InternalServerErrorException)
    })

    it('owner only can update', async () => {
      if(!existingRoom) throw Error
      vi.spyOn(repository, 'get').mockResolvedValue(existingRoom)

      await expect(service.updateRoom(existingRoom.id, roomUpdateDto, 'fake-user-id'))
       .rejects.toBeInstanceOf(ForbiddenException)
    })
  })

  describe('get', () => {

    it('should get', async () => {
      vi.spyOn(repository, 'get').mockResolvedValue(new Room())

      expect(await service.getRoom('room_id')).toBeInstanceOf(RoomResponseDto)
    })

    it('should error not found when wrong id', async () => {
      vi.spyOn(repository, 'get').mockResolvedValue(undefined)

      await expect(service.getRoom('fake_id')).rejects.instanceOf(NotFoundException)
    })
    
  })

  describe('getRooms', () => {

    it('should gets room', async () => {
      vi.spyOn(repository, 'filter').mockResolvedValue([new Room(), new Room()])

      expect(await service.getRooms({member: "uuid"})).length(2)
    })

    it('should get empty', async () => {
      vi.spyOn(repository, 'filter').mockResolvedValue([])

      expect(await service.getRooms({member: "uuid"})).length(0)
    })
   
  })

  describe('join', () => {
    
    it('should join', async () => {
      vi.spyOn(repository, 'filter').mockResolvedValue([]);
      vi.spyOn(repository, 'get').mockResolvedValue(new Room());
      vi.spyOn(repository, 'join').mockResolvedValue(new Room());
      
      expect(await service.joinRoom("room_uuid", "user_uuid"))
        .instanceOf(RoomResponseDto)
    })

    it('should error conflic if user already in room', async() => {
      vi.spyOn(repository, 'filter').mockResolvedValue([new Room()]);
      
      await expect(service.joinRoom("room_uuid", "user_uuid"))
        .rejects.toBeInstanceOf(ConflictException)
    })

    it('should error not found with wrong room', async () => {
      vi.spyOn(repository, 'filter').mockResolvedValue([]);
      vi.spyOn(repository, 'get').mockResolvedValue(undefined);
      
      await expect(service.joinRoom('fake_room_id', "user_uuid"))
        .rejects.toBeInstanceOf(NotFoundException)
    })

    it('should error internal', async () => {
      vi.spyOn(repository, 'filter').mockResolvedValue([]);
      vi.spyOn(repository, 'get').mockResolvedValue(new Room());
      vi.spyOn(repository, 'join').mockResolvedValue(undefined);

      await expect(service.joinRoom('fake_room_id', "user_uuid"))
        .rejects.toBeInstanceOf(InternalServerErrorException)
    })
  })

  describe('leave', () => {
    it('should leave room', async () => {
      vi.spyOn(repository, 'filter').mockResolvedValue([new Room()])
      vi.spyOn(repository, 'get').mockResolvedValue(new Room())
      vi.spyOn(repository, 'leave').mockResolvedValue(true)

      expect(await service.leaveRoom('roomId', 'userId')).toBeUndefined()
    })

    it('should error conflict if user not join room', async () => {
      vi.spyOn(repository, 'filter').mockResolvedValue([])

      await expect(service.leaveRoom('roomId', 'userId'))
        .rejects.toBeInstanceOf(ConflictException)
    })

    it('should error internal if user join in multiple room', async () => {
      vi.spyOn(repository, 'filter').mockResolvedValue([new Room(), new Room()])

      await expect(service.leaveRoom('roomId', 'userId'))
        .rejects.toBeInstanceOf(InternalServerErrorException)
    })

    it('should error Conflict if wrong target room', async () => {
      const userJoinRoom = new Room()
      userJoinRoom.id = "1"
      const targetRoom = new Room()
      targetRoom.id = "2"
      vi.spyOn(repository, 'filter').mockResolvedValue([userJoinRoom])
      vi.spyOn(repository, 'get').mockResolvedValue(targetRoom)

      await expect(service.leaveRoom('roomId', 'userId'))
        .rejects.toBeInstanceOf(ConflictException)
    })
  })

  describe('delete', () => {

    let existingRoom: Room | undefined
    let owner: string = 'owner_id'
    let roomCreateDto: RoomCreateDto
    
    beforeEach(async () => {
      roomCreateDto = new RoomCreateDto()
      roomCreateDto.name = 'existing room'

      existingRoom = new Room()
      existingRoom.id = 'room-uuid',
      existingRoom.name = 'existing room'
      existingRoom.members = new Set(owner)
      existingRoom.owner = owner
    })

    it('should delete', async () => {
      if (!existingRoom) throw new Error()
      vi.spyOn(repository, 'get').mockResolvedValue(existingRoom)
      vi.spyOn(repository, 'delete').mockResolvedValue(true)

      expect(await service.deleteRoom(existingRoom.id, owner)).toBeUndefined()
    })

    it('should error not found', async () => {
      vi.spyOn(repository, 'get').mockResolvedValue(undefined)
      await expect(service.deleteRoom('fake-uuid', owner))
        .rejects.toBeInstanceOf(NotFoundException)
    })

    it('should error forbidden', async () => {
      if (!existingRoom) throw new Error()
      vi.spyOn(repository, 'get').mockResolvedValue(existingRoom)
      await expect(service.deleteRoom(existingRoom.id, 'fake-user-uuid'))
        .rejects.toBeInstanceOf(ForbiddenException)
    })

    it('should error internal', async () => {
      if (!existingRoom) throw new Error()
      vi.spyOn(repository, 'get').mockResolvedValue(existingRoom)
      vi.spyOn(repository, 'delete').mockResolvedValue(false)
      await expect(service.deleteRoom(existingRoom.id, owner))
        .rejects.toBeInstanceOf(InternalServerErrorException)
    })
  })

});
