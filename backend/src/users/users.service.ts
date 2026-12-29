import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from './entities/user.entity.js';
import { In, Repository } from 'typeorm'
import { CreateUserDto } from './dto/create-user.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { ResponseUserDto } from './dto/response-user.dto.js';


@Injectable()
export class UsersService {

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) { }


  /**
   * 
   * @param createUserDto 
   * @returns 
   * 
   */
  async createUser(createUserDto: CreateUserDto)
  : Promise<User> {
    const newUser = new User()
    newUser.email = createUserDto.email
    newUser.password = createUserDto.password
    return await this.usersRepository.save(newUser)
  }


  /**
   * 
   * @param id 
   * @returns Promise<User>
   * @throws NotFoundException
   */
  async findOneById(id: string): Promise<User> {
    const newUser = await this.usersRepository.findOneBy({ id })
    if (!newUser) throw new NotFoundException()
    return newUser
  }


  /**
   * 
   * @param email 
   * @returns 
   * @throws NotFoundException
   */
  async findOneByEmail(email: string): Promise<User> {
    const newUser = await this.usersRepository.findOneBy({ email })
    if (!newUser) throw new NotFoundException()
    return newUser
  }


  /**
   * 
   * @param ids 
   * @returns 
   */
  async findUsers(ids: string[]): Promise<ResponseUserDto[]> {
    if (ids.length === 0) {
      return [];
    }

    const uniqueIds = [...new Set(ids)];
    const users = await this.usersRepository.find({
      where: { id: In(uniqueIds) },
    });

    const userMap = new Map(users.map((user) => [user.id, user]));
    const orderedUsers = ids
      .map((id) => userMap.get(id))
      .filter((user): user is NonNullable<typeof user> => Boolean(user));

    return orderedUsers.map((user) => {
      const resDto = new ResponseUserDto()
      resDto.email = user.email
      resDto.id = user.id
      return resDto
    });
  }


  /**
   * 
   * @param userId 
   * @param refreshToken 
   * @returns 
   * @throws NotFoundException
   */
  async updateRefreshToken(userId: string, refreshToken: string | null): Promise<User> {
    const user = await this.usersRepository.findOneBy({ id: userId })
    if (!user) throw new NotFoundException()
    user.refreshToken = refreshToken
    return await this.usersRepository.save(user)
  }

}
