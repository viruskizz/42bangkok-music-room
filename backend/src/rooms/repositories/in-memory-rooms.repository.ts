import { randomUUID } from "node:crypto";
import { RoomCreateDto } from "../dto/room-create.dto.js";
import { RoomQueryDto } from "../dto/room-query.dto.js";
import { RoomUpdateDto } from "../dto/room-update.dto.js";
import { Room } from "../models/room.model.js";
import { IRoomsRepository } from "./rooms.repository.js";
import { Injectable } from "@nestjs/common";


@Injectable()
export class InMemoryRoomsRepository implements IRoomsRepository {

        private _rooms: Map<string, Room>

        constructor () {
            this._rooms = new Map<string, Room>
        }

        async create(userId: string, roomCreateDto: RoomCreateDto): Promise<Room|undefined> {
            const room: Room = new Room()
            room.id = randomUUID()
            room.name = roomCreateDto.name
            room.owner = userId
            room.description = roomCreateDto?.description || null
            room.genre = roomCreateDto?.genre || null
            room.members.add(room.owner)
            this._rooms.set(room.id, room)
            return this._cloneRoom(room)
        }

        async update(roomId: string, roomUpdateDto: RoomUpdateDto): Promise<Room|undefined> {
            const room = this._rooms.get(roomId)
            if (!room) return room
            if (roomUpdateDto.name) room.name = roomUpdateDto.name
            if (roomUpdateDto.description) room.description = roomUpdateDto.description
            if (roomUpdateDto.genre) room.genre = roomUpdateDto.genre
            return this._cloneRoom(room)
        }

        async get(roomId: string): Promise<Room|undefined> {
            const room = this._rooms.get(roomId)
            if (!room) return undefined
            return this._cloneRoom(room)
        }
        
        async filter(query: RoomQueryDto): Promise<Room[]> {
            const rooms: Room[] = []

            const isExistingRoom = (rooms: Room[], room: Room): Boolean => {
                const existingRooms = rooms.filter(r => r.id === room.id)
                if (existingRooms.length) return true
                return false
            }

            if (query.member){
                for (let room of this._rooms.values()) {
                    if (room.members.has(query.member) && !isExistingRoom(rooms, room)) {
                        rooms.push(this._cloneRoom(room))
                    }
                }
            }

            if (query.genre){
                for (let room of this._rooms.values()) {
                    if (room.genre == query.genre && !isExistingRoom(rooms, room)) {
                        rooms.push(this._cloneRoom(room))
                    }
                }
            }

            return rooms
        }

        async join(roomId: string, userId: string): Promise<Room|undefined> {
            const room = this._rooms.get(roomId)
            if (!room) return undefined
            if (room.members.has(userId)) return undefined
            room.members.add(userId)
            return this._cloneRoom(room)
        }

        async leave(roomId: string, userId: string): Promise<Boolean|undefined> {
            const room = this._rooms.get(roomId)
            if (!room) return undefined
            return room.members.delete(userId)
        }

        async delete(roomId: string): Promise<Boolean | undefined> {
            if (!this._rooms.has(roomId)) return undefined
            return this._rooms.delete(roomId)
        }

        async isMember(roomId: string, userId: string): Promise<Boolean> {
            const room = this._rooms.get(roomId)
            if (!room) return false
            return room.members.has(userId)
        }

        async count(): Promise<number> {
            return this._rooms.size
        }

        async countMember(roomId: string): Promise<number|undefined> {
            const room = this._rooms.get(roomId)
            if (!room) return undefined
            return room.members.size
        }

        private _cloneRoom(room:Room): Room {
            const cloneRoom = new Room()
            cloneRoom.id = room.id
            cloneRoom.owner = room.owner
            cloneRoom.description = room.description
            cloneRoom.genre = room.genre
            cloneRoom.name = room.name
            cloneRoom.members = new Set(room.members)
            return cloneRoom
        }
}