import { Column, Entity, Index, ManyToOne, Unique, type Relation } from "typeorm"
import { Room } from "./room.entity.js"
import { Base } from "../../common/entities/base.entity.js"


@Entity()
@Index('UQ_room_track_active', ['roomId', 'trackId'], {
  unique: true,
  where: '"deletedAt" IS NULL'
})
@Index(['roomId', 'position'])
export class RoomTrack extends Base {

  @Column({type: 'uuid'})
  trackId: string

  @Column({type: 'uuid'})
  roomId: string;
  
  @ManyToOne(() => Room, (room) => room.tracks, {nullable: false})
  room: Relation<Room>

  @Column({type: 'int'})
  position: number;

  static create(roomId: string, trackId: string, userId: string, position: number): RoomTrack {
    const roomMember = new RoomTrack()
    roomMember.createdBy = userId
    roomMember.updatedBy = userId
    roomMember.trackId = trackId
    roomMember.roomId = roomId
    roomMember.position = position
    return roomMember
  }
}
