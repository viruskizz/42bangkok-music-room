import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'

@Entity()
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string

    @Column({unique: true})
    email: string

    @Column()
    password: string

    @Column({
        type: 'text',
        nullable: true,
        default: null
    })
    refreshToken: string|null

    static create(email: string, password: string): User {
        const user = new User
        user.email = email
        user.password = password
        return user
    }
}
