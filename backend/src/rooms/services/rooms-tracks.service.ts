import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException, Optional } from "@nestjs/common";
import { EntityManager, QueryFailedError, Repository } from "typeorm";
import { RoomTrack } from "../entities/room-track.entity.js";
import { TracksService } from "../../tracks/tracks.service.js";
import { InjectRepository } from "@nestjs/typeorm";
import {
  DEFAULT_ROOM_TRACKS_OPTIONS,
  ROOM_TRACKS_OPTIONS,
  type RoomTracksOptions
}
  from "./rooms-tracks-token.js";
import { UsersService } from "../../users/users.service.js";
import { ResponseRoomTrackDto } from "../dto/response-room-track.dto.js";


@Injectable()
export class RoomsTracksService {

  private readonly gap: number
  private readonly minGap: number

  constructor(
    @InjectRepository(RoomTrack)
    private readonly trackRepository: Repository<RoomTrack>,
    private readonly entityManager: EntityManager,
    private readonly tracksService: TracksService,
    private readonly usersService: UsersService,
    @Optional()
    @Inject(ROOM_TRACKS_OPTIONS)
    option?: RoomTracksOptions
  ) {
    this.gap = option?.gap ?? DEFAULT_ROOM_TRACKS_OPTIONS.gap
    this.minGap = option?.minGap ?? DEFAULT_ROOM_TRACKS_OPTIONS.minGap
  }

  async add(roomId: string, trackId: string, userId: string): Promise<void> {
    try {
      // Bussiness logic: track must be existed
      const track = await this.tracksService.findOne(trackId)

      // Bussiness logic: user must be existed
      const user = await this.usersService.findOneById(userId)

      // Let check last position
      const lastTrack = await this.trackRepository.findOne({
        where: { roomId },
        order: { position: 'DESC' },
      })

      // Init nextPosition
      const nextPosition = (lastTrack?.position ?? 0) + this.gap

      // add track
      await this.trackRepository.save(
        RoomTrack.create(roomId, track.id, user.id, nextPosition))

    } catch (error: unknown) {
      if (error instanceof QueryFailedError) {
        throw new BadRequestException()
      }
      throw error
    }
  }

  async remove(roomId: string, trackId: string, userId: string)
    : Promise<void> {
    try {
      // Bussiness logic: track must be existed
      const track = await this.tracksService.findOne(trackId)

      // Bussiness logic: user must be existed
      const user = await this.usersService.findOneById(userId)

      const roomTrack = await this.trackRepository.findOneBy({ roomId, trackId: track.id })
      if (!roomTrack) throw new BadRequestException()

      // set value for audit
      roomTrack.deletedBy = user.id
      roomTrack.updatedBy = user.id
      await this.trackRepository.save(roomTrack)
      await this.trackRepository.softRemove(roomTrack)
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) {
        throw new BadRequestException()
      }
      throw error
    }
  }

  async move(
    roomId: string,
    trackId: string,
    userId: string,
    after: number | null,
    before: number | null,
  ): Promise<void> {
    const hasAfter = after !== null && after !== undefined;
    const hasBefore = before !== null && before !== undefined;

    if ((hasAfter && hasBefore) || (!hasAfter && !hasBefore)) {
      throw new BadRequestException('Provide either after or before');
    }

    await this.tracksService.findOne(trackId);
    await this.usersService.findOneById(userId);

    try {
      await this.entityManager.transaction(async (manager) => {
        const tracks = await manager.find(RoomTrack, {
          where: { roomId },
          order: { position: 'ASC', id: 'ASC' },
        });

        const movingIdx = tracks.findIndex((t) => t.trackId === trackId);
        if (movingIdx === -1) {
          throw new NotFoundException('Track not found in room');
        }

        const roomTrack = tracks[movingIdx];
        let middle: number;

        if (hasAfter) {
          const anchorIdx = tracks.findIndex((t) => t.position === after);
          if (anchorIdx === -1) {
            throw new NotFoundException('Anchor track (after) not found');
          }

          const prevPos = tracks[anchorIdx].position;
          const nextPos =
            anchorIdx + 1 < tracks.length
              ? tracks[anchorIdx + 1].position
              : prevPos + this.gap;

          if (nextPos - prevPos <= this.minGap) {
            throw new ConflictException('Queue rebalanced, please retry move');
          }

          middle =
            anchorIdx + 1 < tracks.length
              ? prevPos + (nextPos - prevPos) / 2
              : nextPos;
        } else {
          const anchorIdx = tracks.findIndex((t) => t.position === before);
          if (anchorIdx === -1) {
            throw new NotFoundException('Anchor track (before) not found');
          }

          const nextPos = tracks[anchorIdx].position;
          const prevPos = anchorIdx > 0 ? tracks[anchorIdx - 1].position : 0;

          if (nextPos - prevPos <= this.minGap) {
            throw new ConflictException('Queue rebalanced, please retry move');
          }

          middle = prevPos + (nextPos - prevPos) / 2;
        }

        roomTrack.position = middle;
        roomTrack.updatedBy = userId;
        await manager.save(roomTrack);
      });
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) {
        throw new BadRequestException();
      }
      throw error;
    }
  }

  async rebalanceRoomTracks(
    roomId: string,
    actorId: string,
  ): Promise<void> {
    try {
      await this.usersService.findOneById(actorId);
      await this.entityManager.transaction(async (manager) => {
        const tracks = await this.findByRoom(roomId)
  
        for (let i = 0; i < tracks.length; i++) {
          const targetPosition = (i + 1) * this.gap;
          if (tracks[i].position !== targetPosition) {
            tracks[i].position = targetPosition;
            tracks[i].updatedBy = actorId;
          }
        }
  
        if (tracks.length > 0) {
          await manager.save(tracks);
        }
      })
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) {
        throw new BadRequestException();
      }
      throw error;
    }
  }

  async findByRoom(roomId: string) {
    return await this.trackRepository.find({
      where: { roomId },
      order: { position: 'ASC', id: 'ASC' },
    });
  }


  /**
   * 
   * @param roomId 
   * @param trackId 
   * @returns 
   * @throws NotFoundException
   */
  async findByRoomTrack(roomId: string, trackId: string) {
    let roomTrack = await this.trackRepository.findOneBy({ roomId, trackId })
    if (!roomTrack) throw new NotFoundException("Not found RoomTrack")
    let track = await this.tracksService.findOne(trackId)
    if (!track) throw new NotFoundException("Not found Track")

    let dto: ResponseRoomTrackDto = new ResponseRoomTrackDto()
    dto = Object.assign(dto, track)
    dto.position = roomTrack.position
    return dto
  }
}