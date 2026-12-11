import type { IRoomsRepository } from './rooms.repository.js';
import { InMemoryRoomsRepository } from './in-memory-rooms.repository.js';
import { RoomCreateDto } from '../dto/room-create.dto.js';
import { RoomUpdateDto } from '../dto/room-update.dto.js';
import { Room } from '../models/room.model.js';
import { RoomQueryDto } from '../dto/room-query.dto.js';


describe('RoomsRepository', () => {
    let repo: IRoomsRepository;
    let roomCreateDto: RoomCreateDto;
    let userId: string;
    let existingRoom: Room | undefined;

    beforeEach(async () => {
        repo = new InMemoryRoomsRepository()

        roomCreateDto = new RoomCreateDto()
        roomCreateDto.name = "Handsome Cadet Music Room Party"
        roomCreateDto.description = "This room is Thai Rock Music enjoy to join"
        roomCreateDto.genre = "Rock"
        
        userId = '7c82a727-c7ee-4bab-8a74-da1279c5c60f'

        existingRoom = await repo.create(userId, roomCreateDto)
    });

    it('should be defined', () => {
        expect(repo).toBeDefined();
    });

    describe('create', () => {
        
        it('should createRoom ', async () => {

            expect(await repo.count()).equal(1)

            // act
            const room = await repo.create(userId, roomCreateDto)
            if (!room) throw new Error("Room is undefine")

            // assert
            expect(room.owner).equal(userId)
            expect(room.name).equal(roomCreateDto.name)
            expect(room.description).equal(roomCreateDto.description)
            expect(room.genre).equal(roomCreateDto.genre)
            expect(room.id).toBeDefined()
            expect(room.members).include(userId)
            expect(await repo.count()).equal(2)
        })
    })

    describe('update', () => {

        const roomUpdateDto = new RoomUpdateDto()
        roomUpdateDto.genre = "Pop"

        it('should be update', async() => {

            // act
            const room = await repo.update(existingRoom!.id, roomUpdateDto)

            // assert
            expect(room).toBeDefined()
            expect(room).toBeInstanceOf(Room)
            expect(room!.id).eq(existingRoom!.id)
            expect(room!.genre).eq("Pop")
        })
        it('should be undefine', async() => {
            // act
            const room = await repo.update('fake_uuid', roomUpdateDto)
            // assert
            expect(room).toBeUndefined()
        })
    })

    describe('get', () => {

        it('should get room', async() => {
            const room = await repo.create(userId, roomCreateDto)

            if (!room) throw new Error("Room is undefined")

            expect(room).toBeInstanceOf(Room)

            const getRoom = await repo.get(room!.id)

            expect(getRoom).toEqual(room)
        })

        it('should get undefine', async() => {
            await repo.create(userId, roomCreateDto)

            const getRoom = await repo.get('fake_uuid')

            expect(getRoom).toBeUndefined()
        })
    })

    describe('join', () => {

        const newUserId = '8c82a727-c7ee-4bab-8a74-da1279c5c60f'

        it('should join room', async() => {
            // arrange
            const room = await repo.join(existingRoom!.id, newUserId)
            // assert
            expect(room).toBeDefined()
            expect(room).toBeInstanceOf(Room)
            expect(room!.members).include(newUserId)
        })

        it('should undefined with wrong room', async() => {
            // arrange
            const room = await repo.join('fake_uuid', newUserId)
            // assert
            expect(room).toBeUndefined()
        })

        it('should be undefined when user existed in members', async() => {
            expect(await repo.join(existingRoom!.id, userId)).toBeUndefined()
        })
    })

    describe('leave', () => {
        // frist step join with another member

        it('should leave room', async() => {
            const newUserId = '8c82a727-c7ee-4bab-8a74-da1279c5c60f'

            expect(await repo.countMember(existingRoom!.id)).eq(1)
            
            const joinRoom = await repo.join(existingRoom!.id, newUserId)
            expect(joinRoom).toBeInstanceOf(Room)
            expect(await repo.isMember(existingRoom!.id, newUserId)).eq(true)
            expect(await repo.countMember(existingRoom!.id)).eq(2)

            const leaveRoom = await repo.leave(existingRoom!.id, newUserId)
            expect(leaveRoom).eq(true)
            expect(await repo.isMember(existingRoom!.id, newUserId)).eq(false)
            expect(await repo.countMember(existingRoom!.id)).eq(1)
        })

        it('should be undefined with wrong room', async () => {
            expect(await repo.leave('fake_room_id', 'fake_user_id')).toBeUndefined()
        })

        it('should be false with wrong user', async () => {
            expect(await repo.leave(existingRoom!.id, 'fake_user_uuid')).eq(false)
        })
    })

    describe('filter', () => {
        it('filter user joined in room', async () => {
            const query = new RoomQueryDto()
            query.member = userId

            const rooms = await repo.filter(query)
            
            expect(rooms.length).eq(1)
            expect(rooms[0].id).eq(existingRoom!.id)
        })

        it('filter with fake user should get empty array', async () => {
            const query = new RoomQueryDto()
            query.member = ""

            const rooms = await repo.filter(query)
            expect(rooms.length).eq(0)
        })
    })

    describe('delete', () => {

        it('should be delete', async() => {
            if (!existingRoom) throw new Error()
            
            expect(await repo.delete(existingRoom.id)).eq(true)
        })

        it('should be undefine', async() => {
            expect(await repo.delete('fake-room-uuid')).toBeUndefined()
        })
    })

});
