import { Column, Entity, Index, OneToMany } from "typeorm"
import { RoomMember } from "./room-member.entity.js"
import { RoomTrack } from "./room-track.entity.js"
import { Base } from "../../common/entities/base.entity.js"


@Entity()
@Index('UQ_room_owner_active', ['owner'], {
  unique: true,
  where: '"deletedAt" IS NULL', // หรือ "deleted_at" IS NULL ตามชื่อคอลัมน์จริงใน DB
})
export class Room extends Base {

  @Column({type: 'text'})
  title: string

  @Column({type: 'text', nullable: true, default: null})
  description: string|null

  @Column({type: 'text', nullable: true, default: null})
  genre: string|null

  @Column({type: 'text'})
  owner: string

  @OneToMany(() => RoomMember, (member) => member.room, {cascade: ['soft-remove', 'remove'], eager: true},)
  members: RoomMember[]

  @OneToMany(() => RoomTrack, (track) => track.room, {cascade: ['soft-remove', 'remove'], eager: true})
  tracks: RoomTrack[]

  static create(userId: string, data: {title: string, description?: string, genre?: string})
  : Room {
    const room = new Room()
    room.owner = userId
    room.createdBy = userId
    room.updatedBy = userId
    room.title = data.title
    room.description = data.description ?? null
    room.genre = data.genre ?? null
    return room
  }
}
