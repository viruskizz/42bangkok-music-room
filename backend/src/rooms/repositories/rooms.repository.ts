import { RoomCreateDto } from "../dto/room-create.dto.js";
import { RoomQueryDto } from "../dto/room-query.dto.js";
import { RoomUpdateDto } from "../dto/room-update.dto.js";
import { Room } from "../models/room.model.js";


export interface IRoomsRepository {
    create(userId: string, roomCreateDto: RoomCreateDto): Promise<Room|undefined>
    update(roomId: string, roomUpdateDto: RoomUpdateDto): Promise<Room|undefined>
    get(roomId: string): Promise<Room|undefined>
    filter(query: RoomQueryDto): Promise<Room[]>
    join(roomId: string, userId: string): Promise<Room|undefined>
    leave(roomId: string, userId: string): Promise<Boolean|undefined>
    isMember(roomId: string, userId: string): Promise<Boolean|undefined>
    count(): Promise<number>
    countMember(roomId: string): Promise<number|undefined>
    delete(roomId: string): Promise<Boolean|undefined>
}

export const I_ROOMS_REPOSITORY = Symbol('I_ROOMS_REPOSITORY');
