import { Column, Entity, ManyToOne, Unique } from "typeorm"
import { Room } from "./room.entity.js"
import { Base } from "../../common/entities/base.entity.js"


@Entity()
@Unique(['room', 'track'])
export class RoomTrack extends Base {

  @ManyToOne(() => Room, (room) => room.tracks)
  room: Room

  @Column({
    type: 'uuid',
  })
  track: string

  @Column({
    type: 'uuid'
  })
  adder: string
}
