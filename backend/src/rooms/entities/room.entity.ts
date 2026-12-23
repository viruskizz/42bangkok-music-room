import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm"
import { RoomMember } from "./room-member.entity.js"
import { RoomTrack } from "./room-track.entity.js"
import { Base } from "../../common/entities/base.entity.js"


@Entity()
export class Room extends Base<Room> {

  @Column()
  name: string

  @Column({
    type: 'text',
    nullable: true,
    default: null
  })
  description: string|null

  @Column({
    type: 'text',
    nullable: true,
    default: null
  })
  genre: string|null

  @Column({
    type: 'text'
  })
  owner: string

  @OneToMany(() => RoomMember, (member) => member.room)
  members: RoomMember[]

  @OneToMany(() => RoomTrack, (track) => track.room)
  tracks: RoomTrack[]

  constructor(entity?: Partial<Room>) {
    super(entity)
		Object.assign(this, entity);
	}
}