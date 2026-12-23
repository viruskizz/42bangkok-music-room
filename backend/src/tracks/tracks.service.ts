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

  async create(userId: string, createTrackDto: CreateTrackDto)
  : Promise<ResponseTrackDto> {
    try {
      const track = new Track({
        title: createTrackDto.title,
        author: createTrackDto.author ?? null,
        genre: createTrackDto.genre ?? null,
        durationMs: createTrackDto.durationMs ?? null,
        src: createTrackDto.src,
        createdBy: userId,
        updatedBy: userId,
      })
      const newTrack = await this.entityManager.save(track)
      return new ResponseTrackDto(newTrack)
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
    const response: ResponseTrackDto[] = []
    for (let track of tracks) {
      response.push(new ResponseTrackDto(track))
    }
    return response
  }

  async findOne(id: string): Promise<ResponseTrackDto> {
    const track = await this.trackRepository.findOneBy({id})
    if (!track) throw new NotFoundException()
    return new ResponseTrackDto(track)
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
    return new ResponseTrackDto(trackUpdate)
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
