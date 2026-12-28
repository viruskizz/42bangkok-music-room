import { Test, TestingModule } from '@nestjs/testing';
import { TracksService } from './tracks.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Track } from './entities/track.entity.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { ResponseTrackDto } from './dto/response-track.dto.js';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { UpdateTrackDto } from './dto/update-track.dto.js';
import { DataSource, Repository } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { UsersModule } from '../users/users.module.js';

describe('TracksService', () => {
  let service: TracksService;
  let dataSource: DataSource;
  let trackRepo: Repository<Track>
  let userRepo: Repository<User>
  let user: User

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          entities: [Track, User],
          synchronize: true,
          dropSchema: true
        }),
        TypeOrmModule.forFeature([Track, User]),
        UsersModule
      ],
      providers: [TracksService],
    }).compile();

    service = module.get<TracksService>(TracksService);
    dataSource = module.get<DataSource>(DataSource)
    trackRepo = dataSource.getRepository(Track)
    userRepo = dataSource.getRepository(User)
    user = await userRepo.save(User.create('user-1@testing.abc', 'password'))
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {

    let createTrackDto: CreateTrackDto
    const title = "Hotel Califonia"
    const src = "https://www.youtube.com/watch?v=dLl4PZtxia8"

    beforeEach(async () => {
      createTrackDto = new CreateTrackDto()
    })

    it('should create track', async () => {
      createTrackDto.title = title
      createTrackDto.src = src
      const track = await (service.create(user.id, createTrackDto))

      expect(track).toBeInstanceOf(ResponseTrackDto)
      expect(track.title).eq(title)
      expect(track.src).eq(src)
    })

    it('should error no title', async () => {
      createTrackDto.src = src
      await expect(service.create(user.id, createTrackDto)).rejects
        .toBeInstanceOf(BadRequestException)
    })

    it('should error no src', async () => {
      createTrackDto.title = title
      await expect(service.create(user.id, createTrackDto)).rejects
        .toBeInstanceOf(BadRequestException)
    })

    it('should error fake user', async() => {
      createTrackDto.title = title
      await expect(service.create('fake-user-uuid', createTrackDto)).rejects
        .toBeInstanceOf(NotFoundException)
    })

  })

  describe('find', () => {

    const tracks: ResponseTrackDto[] = []

    beforeEach(async () => {
      for (let i = 1; i <= 3; i++) {
        const dto = new CreateTrackDto()
        dto.title = `title-${i}`
        dto.src = `src-${i}`
        tracks.push(await service.create(user.id, dto))
      }
    })

    it('should find one', async () => {
      const track = await service.findOne(tracks[0].id)
      if (!track) throw new Error()
      expect(track.id).eq(tracks[0].id)
      expect(track.title).eq(tracks[0].title)
      expect(track.src).eq(tracks[0].src)
      expect(track.createdBy).eq(tracks[0].createdBy)
      expect(track.createdAt).toEqual(tracks[0].createdAt)
      expect(track.updatedBy).eq(tracks[0].updatedBy)
      expect(track.updatedAt).toEqual(tracks[0].updatedAt)
    })

    it('should error not found', async () => {
      await expect(service.findOne('fake-uuid')).rejects
        .toBeInstanceOf(NotFoundException)
    })

    it('should find all', async() => {
      const ts = await service.findAll()

      expect(ts).length(3)
      for (let t of ts) {
        expect(t).instanceOf(ResponseTrackDto)
      }
    })
  })

  describe('update', () => {

    const tracks: ResponseTrackDto[] = []

    beforeEach(async () => {
      for (let i = 1; i <= 3; i++) {
        const dto = new CreateTrackDto()
        dto.title = `title-${i}`
        dto.src = `src-${i}`
        tracks.push(await service.create(user.id, dto))
      }
    })

    it('should update', async() => {
      const updateTrackDto = new UpdateTrackDto()
      updateTrackDto.title = "Zombies"

      // const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
      // await sleep(1000); // รอ 10ms
      
      const updateTrack = await service.update(tracks[0].id, updateTrackDto, user.id)

      expect(updateTrack).toBeInstanceOf(ResponseTrackDto)
      expect(updateTrack.title).eq("Zombies")
      expect(updateTrack.updatedBy).eq(user.id)
      expect(updateTrack.updatedAt.getTime()).toBeGreaterThanOrEqual(tracks[0].updatedAt.getTime())
    })

    it('should error not found', async() => {
      const updateTrackDto = new UpdateTrackDto()
      updateTrackDto.title = "Zombies"
      
      await expect(service.update("fake-track-uuid", updateTrackDto, user.id))
        .rejects.toBeInstanceOf(NotFoundException)
    })

    it('should error fake user', async() => {
      const updateTrackDto = new UpdateTrackDto()
      updateTrackDto.title = "Zombies"
      
      await expect(service.update(tracks[0].id, updateTrackDto, "lockdoor")).rejects
        .toBeInstanceOf(NotFoundException)
    })
  })

  describe('remove', () => {
    let tracks: ResponseTrackDto[] = []

    beforeEach(async () => {
      for (let i = 1; i <= 3; i++) {
        const dto = new CreateTrackDto()
        dto.title = `title-${i}`
        dto.src = `src-${i}`
        tracks.push(await service.create(user.id, dto))
      }
    })

    it("should be remove", async() => {
      tracks = await service.findAll()
      expect(tracks).length(3)

      await service.remove(tracks[0].id, user.id)

      expect(await service.findAll()).length(2)
      await expect(service.findOne(tracks[0].id)).rejects
        .toBeInstanceOf(NotFoundException)

      const trackRepo = dataSource.getRepository(Track);
      const removeTrack = await trackRepo.findOne({where: {id: tracks[0].id}, withDeleted: true})

      if (!removeTrack) throw new Error()
      expect(removeTrack.deletedAt).toBeDefined()
      expect(removeTrack.deletedBy).eq(user.id)
      expect(removeTrack.updatedBy).eq(user.id)
    })
  })

  it('findTracks', async () => {
    for(let i = 1; i <= 20; i++) {
      const dto = new CreateTrackDto()
      dto.title = `title-${i}`
      dto.src = `http://tracks/${i}`
      await service.create(user.id, dto)
    }

    let tracks = await service.findAll()
    tracks = tracks.filter((t, i) => i % 2 === 0)
    expect(tracks).length(10)

    const ids = tracks.map(t => t.id)

    const ts = await service.findTracks(ids)
    for(let [i, id]of ids.entries()) {
      expect(ts[i].id).eq(id)
    }
  })

  afterEach(async () => {
    if (dataSource?.isInitialized) {
      await dataSource.destroy()
    }
  })
});
