import { Injectable, NotFoundException} from '@nestjs/common';
import { User } from './entities/user.entity.js';
import { EntityManager, Repository } from 'typeorm'
import { CreateUserDto } from './dto/create-user.dto.js';
import { InjectRepository } from '@nestjs/typeorm';


@Injectable()
export class UsersService {

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly entityManager: EntityManager
  ) { }

  async createUser(createUserDto: CreateUserDto)
    : Promise<User> {
    return await this.entityManager.save(new User(createUserDto))
  }

  async findOneById(id: string): Promise<User> {
    const newUser = await this.usersRepository.findOneBy({id})
    if (!newUser) throw new NotFoundException()
    return newUser
  }

  async findOneByEmail(email: string): Promise<User> {
    const newUser = await this.usersRepository.findOneBy({email})
    if (!newUser) throw new NotFoundException()
    return newUser
  }

  async updateRefreshToken(userId: string, refreshToken: string | null): Promise<User> {
    const user = await this.usersRepository.findOneBy({id: userId})
    if (!user) throw new NotFoundException()
    user.refreshToken = refreshToken
    return await this.entityManager.save(user)
  }

}
