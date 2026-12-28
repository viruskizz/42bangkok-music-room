import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { EntityManager, QueryFailedError, Repository } from 'typeorm'
import { InjectRepository } from '@nestjs/typeorm';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';
import { Track } from './entities/track.entity.js';
import { ResponseTrackDto } from './dto/response-track.dto.js';


@Injectable()
export class TracksService {

  constructor(
    @InjectRepository(Track)
    private readonly trackRepository: Repository<Track>,
    private readonly entityManager: EntityManager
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
      const newTrack = new Track()
        newTrack.title = createTrackDto.title,
        newTrack.author = createTrackDto.author ?? null
        newTrack.genre = createTrackDto.genre ?? null
        newTrack.durationMs = createTrackDto.durationMs ?? null
        newTrack.src = createTrackDto.src
        newTrack.createdBy = userId
        newTrack.updatedBy = userId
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

  async update(id: string, updateTrackDto: UpdateTrackDto, userId: string)
  : Promise<ResponseTrackDto> {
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
  }

  async remove(id: string, userId: string): Promise<void> {
    const track = await this.trackRepository.findOneBy({id})
    if (!track) throw new NotFoundException()
    track.deletedBy = userId;
    track.updatedBy = userId;
    await this.entityManager.save(track)
    await this.entityManager.softRemove(track)
  }
}
