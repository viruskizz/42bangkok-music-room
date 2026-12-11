import { Injectable } from '@nestjs/common';
import { AuthRegisterDto } from '../auth/dto/auth-register.dto.js';
import { User } from './User.js';


@Injectable()
export class UsersService {

    private _users: User[] = []

    async createUser(authRegisterDto: AuthRegisterDto)
    : Promise<User> {
        const user = new User(authRegisterDto)
        this._users.push(user) 
        return user
    }

    async findUserByEmail(email: string): Promise<User | undefined> {
        return this._users.find((user)=>user.email === email)
    }

    async findUserById(userId: string): Promise<User | undefined> {
        return this._users.find((user)=>user.id === userId)
    }

}
