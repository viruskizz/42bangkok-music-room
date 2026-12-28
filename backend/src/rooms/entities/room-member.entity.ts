import { Column,  Entity, Index, ManyToOne , type Relation } from "typeorm"
import { Room } from "./room.entity.js"
import { Base } from "../../common/entities/base.entity.js"


@Entity()
@Index('UQ_room_member_active', ['member'], {
  unique: true,
  where: '"deletedAt" IS NULL',
})
export class RoomMember extends Base {

  @Column({type: 'uuid'})
  member: string

  @Column({type: 'uuid', nullable: false})
  roomId: string

  @ManyToOne(() => Room, (room) => room.members, {nullable: false})
  room: Relation<Room>

  static create(roomId: string, userId: string): RoomMember {
    const roomMember = new RoomMember()
    roomMember.createdBy = userId
    roomMember.updatedBy = userId
    roomMember.member = userId
    roomMember.roomId = roomId
    return roomMember
  }
}
