import { Column, Entity } from "typeorm"
import { Base } from "../../common/entities/base.entity.js"


@Entity()
export class Track extends Base<Track> {

	@Column({ type: 'text' })
	title: string

	@Column({ type: 'text', nullable: true })
	author: string | null

	@Column({ type: 'text', nullable: true })
	genre: string | null

	@Column({ type: 'int', nullable : true })
	durationMs: number | null

  @Column({ type: 'text' })
  src: string

	constructor(entity: Partial<Track>) {
		super(entity)
    Object.assign(this, entity);
  }
}
