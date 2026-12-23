import { Column, Entity, ManyToOne } from "typeorm"
import { Room } from "./room.entity.js"
import { Base } from "../../common/entities/base.entity.js"


@Entity()
export class RoomMember extends Base<RoomMember> {

	@ManyToOne(() => Room, (room) => room.members)
  room: Room

	@Column({
		type: 'uuid',
		unique: true
	})
  member: string

  constructor(entity?: Partial<RoomMember>) {
    super(entity)
		Object.assign(this, entity);
	}
}