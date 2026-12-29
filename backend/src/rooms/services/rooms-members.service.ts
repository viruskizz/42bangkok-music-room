import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { RoomMember } from "../entities/room-member.entity.js";
import { QueryFailedError, Repository } from "typeorm";
import { UsersService } from "../../users/users.service.js";


@Injectable()
export class RoomsMembersService {

  // Do not Inject RoomsService for protect circular refference.
  constructor(
    @InjectRepository(RoomMember)
    private readonly memberRepository: Repository<RoomMember>,
    private readonly usersService: UsersService
  ) {}


  /**
   * 
   * @param roomId 
   * @param userId 
   * @throws BadRequestException
   * @throws NotFoundException
   */
  async join(roomId: string, userId: string): Promise<void> {
    try {
      // Bussiness logic: user must existed
      const user = await this.usersService.findOneById(userId)
      
      await this.memberRepository.save(RoomMember.create(roomId, user.id))
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) {
        throw new BadRequestException()
      }
      throw error
    }
  }


  /**
   * 
   * @param roomId 
   * @param userId 
   * @throws NotFoundException
   */
  async leave(roomId: string, userId: string): Promise<void> {
    const member = await this.memberRepository.findOneBy({memberId: userId, roomId})
    if (!member) throw new NotFoundException()
    await this.memberRepository.softRemove(member)
  }

}
