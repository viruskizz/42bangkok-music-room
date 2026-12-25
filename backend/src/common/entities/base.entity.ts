import { Column, ColumnType, CreateDateColumn, 
  DeleteDateColumn, PrimaryGeneratedColumn, 
  UpdateDateColumn } from "typeorm"

function getTimestampColumnType(): ColumnType {
  const dialect = process.env.DB_DIALECT ?? process.env.DB_TYPE;
  if (dialect === 'sqlite' || dialect === 'better-sqlite3') {
    return 'datetime';
  }
  return 'timestamptz';
}

export abstract class Base{
  @PrimaryGeneratedColumn('uuid')
  id: string

  @CreateDateColumn({type: getTimestampColumnType()})
  createdAt: Date

  @Column({type: 'uuid', update: false})
  createdBy: string

  @UpdateDateColumn({type: getTimestampColumnType()})
  updatedAt: Date

  @Column({type: 'uuid'})
  updatedBy: string

  @DeleteDateColumn({type: getTimestampColumnType(), nullable: true, default: null})
  deletedAt: Date | null

  @Column({type: 'uuid', nullable: true, default: null})
  deletedBy: string | null
}
