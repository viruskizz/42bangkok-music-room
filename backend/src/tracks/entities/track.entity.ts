import { Column, Entity } from "typeorm"
import { Base } from "../../common/entities/base.entity.js"


@Entity()
export class Track extends Base {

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

  static create (userId: string, 
    data: {title: string, src: string, auther?: string, 
      genre?: string, durationMs?: number})
  : Track {
    let track = new Track()
    track.createdBy = userId
    track.updatedBy = userId
    track.title = data.title
    track.src = data.src
    track.author = data.auther ?? null
    track.genre = data.genre ?? null
    track.durationMs = data.durationMs ?? null
    return track
  }
}
