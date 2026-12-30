import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateRoomDto } from '../dto/create-room.dto.js';
import { FindOptionsWhere, QueryFailedError, Repository } from 'typeorm';
import { Room } from '../entities/room.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { ResponseRoomDto } from '../dto/response-room.dto.js';
import { UpdateRoomDto } from '../dto/update-room.dto.js';
import { QueryRoomDto } from '../dto/query-room.dto.js';
import { UsersService } from '../../users/users.service.js';
import { RoomsMembersService } from './rooms-members.service.js';
import { TracksService } from '../../tracks/tracks.service.js';
import { ResponseRoomTrackDto } from '../dto/response-room-track.dto.js';


@Injectable()
export class RoomsService {

  constructor(
    @InjectRepository(Room)
    private readonly roomRepository: Repository<Room>,
    private readonly roomsMembersService: RoomsMembersService,
    private readonly usersService: UsersService,
    private readonly tracksService: TracksService
  ) {}

  private async _toResponseDto(room: Room): Promise<ResponseRoomDto> {
    const resDto = new ResponseRoomDto()
    resDto.id = room.id
    resDto.createdAt = room.createdAt
    resDto.createdBy = room.createdBy
    resDto.updatedAt = room.updatedAt
    resDto.updatedBy = room.updatedBy
    resDto.title = room.title
    resDto.description = room.description
    resDto.genre = room.genre
    resDto.owner = room.owner

    // Room members
    const members: string[] = room.members.map(m => m.memberId)
    resDto.members = await this.usersService.findUsers(members)
    
    // Room tracks
    const trackPositions: Map<string, number> = new Map<string, number> ()
    room.tracks.forEach(t => trackPositions.set(t.trackId, t.position))
    const tracks = await this.tracksService.findTracks([...trackPositions.keys()])
    resDto.tracks = tracks.map(t => {
      const trackPosition = trackPositions.get(t.id)
      if (!trackPosition) throw new Error("Error on merge track")
      const dto: ResponseRoomTrackDto = new ResponseRoomTrackDto()
      Object.assign(dto, t)
      dto.position = trackPosition
      return dto
    })
    
    return resDto
  }


  /**
   * 
   * @param createRoomDto 
   * @param userId 
   * @returns
   * @throws ConflictException
   * @throws NotFoundException
   * @throws BadRequestException
   */
  async create(createRoomDto: CreateRoomDto, userId: string)
  : Promise<ResponseRoomDto> {
    try {
      // Bussiness logic: user must be existed
      const user = await this.usersService.findOneById(userId)
  
      // Bussiness logic: user can owner room only one.
      const existingRoom = await this.roomRepository.findOneBy({ owner: userId })
      if (existingRoom) throw new ConflictException("User can owner only one")
  
      const {title, description, genre} = createRoomDto
      const room = await this.roomRepository.save(
        Room.create(user.id, {title, description, genre}))
  
      // Bussiness logic: owner must be in members when create
      await this.roomsMembersService.join(room.id, user.id)
  
      return await this.findOneById(room.id)
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) {
        throw new BadRequestException()
      }
      throw error
    }
  }


  /**
   * 
   * @param id 
   * @param updateRoomDto 
   * @param userId 
   * @returns 
   * @throws NotFoundException
   * @throws BadRequestException
   */
  async update(id: string, updateRoomDto: UpdateRoomDto, userId: string)
  : Promise<ResponseRoomDto> {
    try {
      await this.usersService.findOneById(userId)
      const room = await this.roomRepository.findOneBy({ id })
      if (!room) throw new NotFoundException()
      room.updatedBy = userId
      room.title = updateRoomDto.title ?? room.title
      room.description = updateRoomDto.description ?? null
      room.genre = updateRoomDto.genre ?? null
      const updateRoom = await this.roomRepository.save(room)
      return await this._toResponseDto(updateRoom)
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) {
        throw new BadRequestException()
      }
      throw error
    }
  }


  /**
   * 
   * @param id 
   * @param userId 
   * @throws NotFoundException
   * @throws ForbiddenException
   */
  async remove(id: string, userId: string): Promise<void> {
    try {    
      // Bussiness logic: user must existed.
      await this.usersService.findOneById(userId)

      // Bussiness logic: room must existed.
      const room = await this.roomRepository.findOneBy({ id })
      if (!room) throw new NotFoundException()

      // Bussiness logic: owner only
      if (room.owner !== userId) throw new ForbiddenException()

      room.deletedBy = userId
      await this.roomRepository.save(room)
      await this.roomRepository.softRemove(room)
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) {
        throw new BadRequestException()
      }
      throw error
    }
  }


  /**
   * 
   * @param owner 
   * @returns Promise<ResponseRoomDto>
   * @throws NotFoundException
   */
  async findOneByOwner(owner: string): Promise<ResponseRoomDto> {
    const room = await this.roomRepository.findOneBy({ owner })
    if (!room) throw new NotFoundException()

    return await this._toResponseDto(room)
  }


  /**
   * 
   * @param id 
   * @returns Promise<ResponseRoomDto>
   * @throws NotFoundException
   */
  async findOneById(id: string): Promise<ResponseRoomDto> {
    const room = await this.roomRepository.findOne({ where: {id}, loadEagerRelations: true })
    if (!room) throw new NotFoundException()

    return await this._toResponseDto(room)
  }


  /**
   * 
   * @param query 
   * @returns 
   */
  async findAll(query?: QueryRoomDto): Promise<ResponseRoomDto[]> {
    const page = Math.max(query?.page ?? 1, 1);
    const size = Math.min(Math.max(query?.size ?? 20, 1), 100);
    const skip = (page - 1) * size;

    const where: FindOptionsWhere<Room> = {};
    if (query?.genre) {
      where.genre = query?.genre;
    }

    const [rooms] = await this.roomRepository.findAndCount({
      where,
      order: { createdAt: 'DESC', id: 'ASC' },
      skip,
      take: size,
    });

    return await Promise.all(
      rooms.map(async(room): Promise<ResponseRoomDto> => 
        await this._toResponseDto(room))) 
  }
}
