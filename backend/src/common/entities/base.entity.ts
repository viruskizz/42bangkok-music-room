import { Column, CreateDateColumn, DeleteDateColumn, PrimaryGeneratedColumn, 
  UpdateDateColumn } from "typeorm"


export abstract class Base<T>{
  @PrimaryGeneratedColumn('uuid')
  id: string

  @CreateDateColumn()
  createdAt: Date

  @Column({
    type: 'uuid',
    update: false
  })
  createdBy: string

  @UpdateDateColumn()
  updatedAt: Date

  @Column({
    type: 'uuid'
  })
  updatedBy: string

  @DeleteDateColumn()
  deletedAt: Date | null

  @Column({
    type: 'uuid',
    nullable: true,
    default: null
  })
  deletedBy: string | null

  constructor(entity?: Partial<T>) {
		Object.assign(this, entity);
	}
}
