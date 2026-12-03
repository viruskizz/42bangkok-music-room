import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { RoomResponseDto } from './dto/room-response.dto.js';
import { RoomCreateDto } from './dto/room-create.dto.js';
import { randomUUID } from 'node:crypto';
import { RoomUpdateDto } from './dto/room-update.dto.js';
import { RoomQueryDto } from './dto/room-query.dto.js';

class Room {
    readonly id: string
    public name: string
    public description: string | null
    public genre: string | null
    public owner: string
    public members: Set<string> = new Set<string>()

    constructor(roomCreateDto: RoomCreateDto){
        this.id = randomUUID()
        this.name = roomCreateDto.name
        this.owner = roomCreateDto.owner
        this.description = roomCreateDto?.description || null
        this.genre = roomCreateDto?.genre || null
        this.members.add(this.owner)
    }

    update(roomUpdateDto: RoomUpdateDto){
        if (roomUpdateDto.name) this.name = roomUpdateDto.name
        if (roomUpdateDto.description) this.description = roomUpdateDto.description
        if (roomUpdateDto.genre) this.genre = roomUpdateDto.genre
    }

    roomResponse(): RoomResponseDto {
        return {
            id: this.id,
            name: this.name,
            owner: this.owner,
            description: this.description,
            genre: this.genre,
            members: [...this.members]
        }
    }
}

@Injectable()
export class RoomsService {

    private _rooms = new Map<string, Room>()

    async createRoom(roomCreateDto: RoomCreateDto): Promise<RoomResponseDto> {
        const room = new Room(roomCreateDto)
        this._rooms.set(room.id, room)
        return room.roomResponse()
    }

    async updateRoom(id: string, roomUpdateDto: RoomUpdateDto): Promise<RoomResponseDto> {
        const room = this._rooms.get(id)
        if(!room) throw new NotFoundException()
        room.update(roomUpdateDto)
        return room.roomResponse()
    }

    async getRoom(id: string): Promise<RoomResponseDto> {
        const room = this._rooms.get(id)
        if(!room) throw new NotFoundException()
        return room.roomResponse()
    }

    async getRooms(query: RoomQueryDto): Promise<RoomResponseDto[]> {
        const rooms: Room[] = [...this._rooms.values()]
            .filter((room) => room.genre === query.genre)
        const roomResponse: RoomResponseDto[] = []
        for (let room of rooms) {
            roomResponse.push(room.roomResponse())
        }
        return roomResponse
    }

    async joinRoom(roomId: string, userId: string): Promise<RoomResponseDto> {
        const room = this._rooms.get(roomId)
        if(!room) throw new NotFoundException("Room Not Found")
        if(room.members.has(userId)) throw new ConflictException("User already in room")
        room.members.add(userId)
        return room.roomResponse()
    }

    async leaveRoom(roomId: string, userId: string): Promise<void> {
        const room = this._rooms.get(roomId)
        if(!room) throw new NotFoundException("Room Not Found")
        if(!room.members.has(userId)) throw new ConflictException("User not in room")
        room.members.delete(userId)
    }

}
