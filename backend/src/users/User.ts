import { randomUUID } from 'node:crypto';
import { AuthRegisterDto } from '../auth/dto/auth-register.dto.js';

export type UserSafety = {
    id: string
    email: string
}

export class User {
    readonly id: string
    readonly email: string
    public password: string
    public refreshToken: string | null

    constructor(authRegisterDto: AuthRegisterDto) {
        this.id = randomUUID()
        this.email = authRegisterDto.email
        this.password = authRegisterDto.password
    }

    userResponseSafety(): UserSafety {
        return {
            id: this.id,
            email: this.email
        }
    }
}