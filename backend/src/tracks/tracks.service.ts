import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { EntityManager, In, QueryFailedError, Repository } from 'typeorm'
import { InjectRepository } from '@nestjs/typeorm';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';
import { Track } from './entities/track.entity.js';
import { ResponseTrackDto } from './dto/response-track.dto.js';
import { UsersService } from '../users/users.service.js';


@Injectable()
export class TracksService {

  constructor(
    @InjectRepository(Track)
    private readonly trackRepository: Repository<Track>,
    private readonly entityManager: EntityManager,
    private readonly usersService: UsersService
  ) { }

  private _toResponse(track: Track)
  : ResponseTrackDto{
    const resDto = new ResponseTrackDto()
    resDto.id = track.id
    resDto.createdAt = track.createdAt
    resDto.createdBy = track.createdBy
    resDto.updatedAt = track.updatedAt
    resDto.updatedBy = track.updatedBy
    resDto.title = track.title
    resDto.author = track.author
    resDto.genre = track.genre
    resDto.durationMs = track.durationMs
    resDto.src = track.src
    return resDto
  }

  async create(userId: string, createTrackDto: CreateTrackDto)
  : Promise<ResponseTrackDto> {
    try {
      await this.usersService.findOneById(userId)
      const newTrack = Track.create(userId, createTrackDto)
      const track = await this.entityManager.save(newTrack)
      return this._toResponse(track)
    } catch(error: unknown) {
      if (error instanceof QueryFailedError) {
        throw new BadRequestException()
      } else {
        throw error
      }
    }
  }

  async findAll(): Promise<ResponseTrackDto[]> {
    const tracks = await this.trackRepository.find();
    return tracks.map((track) => this._toResponse(track))
  }

  async findOne(id: string): Promise<ResponseTrackDto> {
    const track = await this.trackRepository.findOneBy({id})
    if (!track) throw new NotFoundException()
    return this._toResponse(track)
  }

  async findTracks(ids: string[]): Promise<ResponseTrackDto[]> {
    if (ids.length === 0) {
      return []
    }

    const uniqueIds = [...new Set(ids)]; 
    const tracks = await this.trackRepository.find({
      where: { id: In(uniqueIds) },
    });

    const trackMap = new Map(tracks.map((track) => [track.id, track]));
    const orderedTracks = ids
      .map((id) => trackMap.get(id))
      .filter((track): track is NonNullable<typeof track> => Boolean(track));

    return orderedTracks.map((track) => this._toResponse(track));   
  }

  async update(id: string, updateTrackDto: UpdateTrackDto, userId: string)
  : Promise<ResponseTrackDto> {
    try {
      await this.usersService.findOneById(userId)
      const track = await this.trackRepository.findOneBy({id})
      if (!track) throw new NotFoundException()
      track.title = updateTrackDto.title ?? track.title
      track.author = updateTrackDto.author ?? track.author
      track.genre = updateTrackDto.genre ?? track.genre
      track.durationMs = updateTrackDto.durationMs ?? track.durationMs
      track.src = updateTrackDto.src ?? track.src
      track.updatedBy = userId
  
      const trackUpdate = await this.entityManager.save(track)
      return this._toResponse(trackUpdate)
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) {
        throw new BadRequestException()
      } else {
        throw error
      }
    }
  }

  async remove(id: string, userId: string): Promise<void> {
    try {
      await this.usersService.findOneById(userId)
      const track = await this.trackRepository.findOneBy({id})
      if (!track) throw new NotFoundException()
      track.deletedBy = userId;
      track.updatedBy = userId;
      await this.entityManager.save(track)
      await this.entityManager.softRemove(track)
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) {
        throw new BadRequestException()
      } else {
        throw error
      }
    }
  }
}
