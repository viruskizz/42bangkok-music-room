import { Column, CreateDateColumn, PrimaryGeneratedColumn, 
  UpdateDateColumn } from "typeorm"


export abstract class Base {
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
}
