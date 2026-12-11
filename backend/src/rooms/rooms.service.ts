import { ConflictException, ForbiddenException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { RoomResponseDto } from './dto/room-response.dto.js';
import { RoomCreateDto } from './dto/room-create.dto.js';
import { RoomUpdateDto } from './dto/room-update.dto.js';
import { RoomQueryDto } from './dto/room-query.dto.js';
import { I_ROOMS_REPOSITORY, type IRoomsRepository } from './repositories/rooms.repository.js';
import { Room } from './models/room.model.js';

@Injectable()
export class RoomsService {

    constructor(
        @Inject(I_ROOMS_REPOSITORY) 
        private repository: IRoomsRepository
    ) {}

    async createRoom(userId: string, roomCreateDto: RoomCreateDto)
    : Promise<RoomResponseDto> {
        const existingRoom = await this.repository.filter({member: userId})
        if (existingRoom.length) throw new ConflictException("User already joined in existing room")

        const room = await this.repository.create(userId, roomCreateDto)
        if (!room) throw new InternalServerErrorException("Internal error can not create room")
        return this._roomResponse(room)
    }

    private _roomResponse(room: Room): RoomResponseDto {
        const roomResponse = new RoomResponseDto()   
        roomResponse.id= room.id,
        roomResponse.name= room.name,
        roomResponse.owner = room.owner,
        roomResponse.description = room.description,
        roomResponse.genre = room.genre,
        roomResponse.members = [...room.members]
        return roomResponse
    }

    async updateRoom(roomId: string, roomUpdateDto: RoomUpdateDto, userId: string): Promise<RoomResponseDto> {
        // let check room is existed
        const room = await this.repository.get(roomId)
        if(!room) throw new NotFoundException()
        
        // let check owner only create room
        if(room.owner !== userId) throw new ForbiddenException()

        const roomUpdate = await this.repository.update(roomId, roomUpdateDto)
        if(!roomUpdate) throw new InternalServerErrorException()
        return this._roomResponse(roomUpdate)
    }

    async getRoom(roomId: string): Promise<RoomResponseDto> {
        const room = await this.repository.get(roomId)
        if(!room) throw new NotFoundException()
        return this._roomResponse(room)
    }

    async getRooms(query: RoomQueryDto): Promise<RoomResponseDto[]> {
        const rooms: Room[] = await this.repository.filter(query)
        const roomResponse: RoomResponseDto[] = []
        for (let room of rooms) {
            roomResponse.push(this._roomResponse(room))
        }
        return roomResponse
    }

    async joinRoom(roomId: string, userId: string): Promise<RoomResponseDto> {

        // let check user is already joined in another room
        const existingRoom = await this.repository.filter({member: userId})
        if(existingRoom.length) throw new ConflictException("User already in room")

        // let get target room
        const room = await this.repository.get(roomId)
        if(!room) throw new NotFoundException("Room Not Found")
        
        // let join room
        const roomJoin = await this.repository.join(roomId, userId)
        if(!roomJoin) throw new InternalServerErrorException("Can not join room")
        
        return this._roomResponse(roomJoin)
    }

    async leaveRoom(roomId: string, userId: string): Promise<void> {
        // let check user is already joined in another room
        const existingRoom = await this.repository.filter({member: userId})
        if(existingRoom.length === 0) throw new ConflictException("User not join in room")
        if(existingRoom.length > 1) 
            throw new InternalServerErrorException("Some thing Error User can not be in multiple room")

        // let get target room
        const room = await this.repository.get(roomId)
        if(!room) throw new NotFoundException("Target room Not Found")

        // let check target and existing room are match
        if(room.id !== existingRoom[0].id)
            throw new ConflictException("User not be member of target room")
        
        // let join room
        const roomJoin = await this.repository.leave(roomId, userId)
        if(!roomJoin) throw new InternalServerErrorException("Can not join room")
    }

    async deleteRoom(roomId: string, userId: string): Promise<void> {
        // let check room is existed
        const room = await this.repository.get(roomId)
        if (!room) throw new NotFoundException()

        // let check user is owner
        if (room.owner !== userId) throw new ForbiddenException()

        if(!(await this.repository.delete(roomId))) 
            throw new InternalServerErrorException()

    }

}
