import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  NotFoundException
} from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Room } from '../entities/room.entity.js';
import { DataSource, IsNull, Not, type Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { RoomTrack } from '../entities/room-track.entity.js';
import { UsersService } from '../../users/users.service.js';
import { RoomsTracksService } from './rooms-tracks.service.js';
import { RoomMember } from '../entities/room-member.entity.js';
import { TracksService } from '../../tracks/tracks.service.js';
import { Track } from '../../tracks/entities/track.entity.js';
import { ROOM_TRACKS_OPTIONS } from './rooms-tracks-token.js';


describe('RoomsTracksService', () => {
  let service: RoomsTracksService;
  let dataSource: DataSource;
  let roomRepo: Repository<Room>
  let trackRepo: Repository<Track>
  let roomTrackRepo: Repository<RoomTrack>
  let userRepo: Repository<User>
  let memberRepo: Repository<RoomMember>
  const gap = 2**8
  const minGap = 1
  const findRoomTrack = async (roomId: string) => 
    roomTrackRepo.find({where: {roomId}, order: {position: 'ASC'}})

  const findRoomTrackRemove = async(roomId: string) => roomTrackRepo.find({
    where: {roomId, deletedBy: Not(IsNull())}, withDeleted: true})


  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          entities: [Room, RoomMember, RoomTrack, User, Track],
          synchronize: true,
          dropSchema: true,
        }),
        TypeOrmModule.forFeature([Room, RoomMember, RoomTrack, User, Track])
      ],
      providers: [
        RoomsTracksService, 
        TracksService,
        UsersService,
        {
          provide: ROOM_TRACKS_OPTIONS,
          useValue: {gap, minGap}
        },
      ]
    }).compile();

    service = module.get<RoomsTracksService>(RoomsTracksService);
    dataSource = module.get<DataSource>(DataSource);
    roomRepo = dataSource.getRepository(Room)
    roomTrackRepo = dataSource.getRepository(RoomTrack)
    trackRepo = dataSource.getRepository(Track)
    userRepo = dataSource.getRepository(User)
    memberRepo = dataSource.getRepository(RoomMember)
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  afterEach(async () => {
    if (dataSource?.isInitialized) {
      await dataSource.destroy()
    }
  })

  describe('add', () => {

    let roomOwner: User
    let room: Room
    let tracks: Track[]

    beforeEach(async () => {
      roomOwner = await userRepo.save(User.create('owner@testing.abc', 'password'))
      room = await roomRepo.save(Room.create(roomOwner.id, {title: "testing-room"}))
      await memberRepo.save(RoomMember.create(room.id, roomOwner.id))

      tracks = []
      for (let i = 1; i <= 100; i++) {
        const title = `test-track-${i}`
        const src = `http://music-room/tracks/${i}`
        const t = Track.create(roomOwner.id, {title, src})
        const track = await trackRepo.save(t)
        tracks.push(track)
      }
    })

    it('should add track', async () => {
      await service.add(room.id, tracks[0].id, roomOwner.id)
    })

    it('should add multiple track', async () => {
      for (let i = 0; i < 10; i++) {
        await service.add(room.id, tracks[i].id, roomOwner.id)
      }
      const ts = await findRoomTrack(room.id)
      expect(ts).length(10)
      for (let i = 0; i < 1; i++) {
        expect(ts[i].position).eq((i + 1) * gap)
      }
    })

    it('should add removed track back', async() => {
      for (let i = 0; i < 10; i++) {
        await service.add(room.id, tracks[i].id, roomOwner.id)
      }
      await(service.remove(room.id, tracks[0].id, roomOwner.id))
      await(service.add(room.id, tracks[0].id, roomOwner.id))
      expect(await findRoomTrack(room.id)).length(10)
      expect(await findRoomTrackRemove(room.id)).length(1)
    })

    it('should error duplicate track', async() => {
      await service.add(room.id, tracks[0].id, roomOwner.id)
      await expect(service.add(room.id, tracks[0].id, roomOwner.id))
        .rejects.toBeInstanceOf(BadRequestException)
    })

    it('should error not found track', async() => {
      await expect(service.add(room.id, 'fake-track-uuid', roomOwner.id))
        .rejects.toBeInstanceOf(NotFoundException)
    })

    it('should error not found user', async() => {
      await expect(service.add(room.id, tracks[0].id, 'fake-user-uuid'))
        .rejects.toBeInstanceOf(NotFoundException)
    })

    it('should error bad roomId', async() => {
      await expect(service.add('fake-room-uuid', tracks[0].id, roomOwner.id))
        .rejects.toBeInstanceOf(BadRequestException)
    })
  })

  describe('remove', () => {
    let roomOwner: User
    let room: Room
    let tracks: Track[]

    beforeEach(async () => {
      roomOwner = await userRepo.save(User.create('owner@testing.abc', 'password'))
      room = await roomRepo.save(Room.create(roomOwner.id, {title: "testing-room"}))
      await memberRepo.save(RoomMember.create(room.id, roomOwner.id))

      tracks = []
      for (let i = 1; i <= 100; i++) {
        const title = `test-track-${i}`
        const src = `http://music-room/tracks/${i}`
        const t = Track.create(roomOwner.id, {title, src})
        const track = await trackRepo.save(t)
        tracks.push(track)
      }
    })

    it('should be remove', async() => {
      for (let i = 0; i < 10; i++) {
        await service.add(room.id, tracks[i].id, roomOwner.id)
      }
      
      let ts = await findRoomTrack(room.id)
      expect(ts).length(10)
      expect(ts[0].trackId).eq(tracks[0].id)
      expect(ts[0].position).eq(gap)

      await(service.remove(room.id, tracks[0].id, roomOwner.id))
      ts = await findRoomTrack(room.id)
      expect(ts).length(9)
      expect(ts[0].trackId).eq(tracks[1].id)
      expect(ts[0].position).eq(gap * 2)

      let removedTracks = await findRoomTrackRemove(room.id)
      expect(removedTracks).length(1)
      expect(removedTracks[0].position).eq(gap)
    })

    it('should error not found track', async() => {
      expect(await service.add(room.id, tracks[0].id, roomOwner.id)).toBeUndefined()
      await expect(service.remove(room.id, 'fake-track-uuid', roomOwner.id))
        .rejects.toBeInstanceOf(NotFoundException)
    })

    it('should error not found user', async() => {
      expect(await service.add(room.id, tracks[0].id, roomOwner.id)).toBeUndefined()
      await expect(service.remove(room.id, tracks[0].id, 'fake-user-uuid'))
        .rejects.toBeInstanceOf(NotFoundException)
    })

    it('should error bad roomId', async() => {
      expect(await service.add(room.id, tracks[0].id, roomOwner.id)).toBeUndefined()
      await expect(service.remove('fake-room-uuid', tracks[0].id, roomOwner.id))
        .rejects.toBeInstanceOf(BadRequestException)
    })

  })

  describe('move', () => {
    let roomOwner: User
    let room: Room
    let tracks: Track[]
    let roomTracks: RoomTrack[]

    beforeEach(async () => {
      roomOwner = await userRepo.save(User.create('owner@testing.abc', 'password'))
      room = await roomRepo.save(Room.create(roomOwner.id, {title: "testing-room"}))
      await memberRepo.save(RoomMember.create(room.id, roomOwner.id))

      tracks = []
      for (let i = 1; i <= 100; i++) {
        const title = `test-track-${i}`
        const src = `http://music-room/tracks/${i}`
        const t = Track.create(roomOwner.id, {title, src})
        const track = await trackRepo.save(t)
        tracks.push(track)
      }

      // create room track
      for (let i = 0; i < 100; i++) {
        await service.add(room.id, tracks[i].id, roomOwner.id)
      }
      roomTracks = await service.findByRoom(room.id)
      expect(roomTracks).length(100)
    })

    it ('should move to first track', async() => {
      let target = roomTracks[99]
      expect(target.position).eq(gap * 100)

      let firstTrack = roomTracks[0]
      
      await service.move(room.id, target.trackId, roomOwner.id, null, firstTrack.position)

      target = await service.findByRoomTrack(room.id, target.trackId)
      expect(target.position).eq(gap / 2)
    })
    
    it ('should move to last track', async() => {
      let target = roomTracks[0]
      let lastTrack = roomTracks[99]

      await service.move(room.id, target.trackId, roomOwner.id, lastTrack.position, null)

      target = await service.findByRoomTrack(room.id, target.trackId)
      expect(target.position).eq(lastTrack.position + gap)
    })

    it ('should move between track (after)', async() => {
      let target = roomTracks[10]
      let after = roomTracks[50]
      let before = roomTracks[51]

      await service.move(room.id, target.trackId, roomOwner.id, after.position, null)

      target = await service.findByRoomTrack(room.id, target.trackId)
      expect(target.position).eq(after.position + ((before.position - after.position)/2))
    })

    it ('should move between track (before)', async() => {
      let target = roomTracks[10]
      let after = roomTracks[50]
      let before = roomTracks[51]

      await service.move(room.id, target.trackId, roomOwner.id, null, before.position)

      target = await service.findByRoomTrack(room.id, target.trackId)
      expect(target.position).eq(after.position + ((before.position - after.position)/2))
    })

    it ('shoud error rebase', async() => {
      let tmpGap = gap
      for (let i = 99; i >= 92; i--) {
        let target = roomTracks[i]
        // let before = roomTracks[0]
        await service.move(room.id, target.trackId, roomOwner.id, null, tmpGap)
        tmpGap /= 2
        let t = await service.findByRoomTrack(room.id, target.trackId)
        // console.log(t.position)
        expect(t.position).eq(tmpGap)
      }
      let ts = await service.findByRoom(room.id)
      let t = ts[0]
      expect(t.trackId).eq(tracks[92].id)
      expect(t.position).eq(1)
      expect(tmpGap).eq(1)

      await expect(service.move(room.id, t.trackId, roomOwner.id, null, tmpGap))
        .rejects.toBeInstanceOf(ConflictException)
    })

    it ('should error bad when provide both before and after', async() => {
      let target = roomTracks[10]
      let after = roomTracks[50]
      let before = roomTracks[51]

      await expect(service.move(room.id, target.trackId, roomOwner.id, after.position, before.position))
        .rejects.toBeInstanceOf(BadRequestException)
    })
     
    it ('should error bad when null both before and after', async () => {
      let target = roomTracks[10]
      await expect(service.move(room.id, target.trackId, roomOwner.id, null, null))
        .rejects.toBeInstanceOf(BadRequestException)
    })

    it ('should error not found track ID', async () => {
      let after = roomTracks[50]
      await expect(service.move(room.id, "fake-track-uuid", roomOwner.id, after.position, null))
        .rejects.toBeInstanceOf(NotFoundException)
    })

    it ('should error after not found', async() => {
      let target = roomTracks[10]

      await expect(service.move(room.id, target.trackId, roomOwner.id, 128, null))
        .rejects.toBeInstanceOf(NotFoundException)
    })

    it ('should error before not found', async() => {
      let target = roomTracks[10]

      await expect(service.move(room.id, target.trackId, roomOwner.id, null, 128))
        .rejects.toBeInstanceOf(NotFoundException)
    })
  })

  describe('rebalance', () => {

    let roomOwner: User
    let room: Room
    let tracks: Track[]
    let roomTracks: RoomTrack[]

    beforeEach(async () => {
      roomOwner = await userRepo.save(User.create('owner@testing.abc', 'password'))
      room = await roomRepo.save(Room.create(roomOwner.id, {title: "testing-room"}))
      await memberRepo.save(RoomMember.create(room.id, roomOwner.id))

      tracks = []
      for (let i = 1; i <= 100; i++) {
        const title = `test-track-${i}`
        const src = `http://music-room/tracks/${i}`
        const t = Track.create(roomOwner.id, {title, src})
        const track = await trackRepo.save(t)
        tracks.push(track)
      }

      // create room track
      for (let i = 0; i < 100; i++) {
        await service.add(room.id, tracks[i].id, roomOwner.id)
      }
      roomTracks = await service.findByRoom(room.id)
      expect(roomTracks).length(100)
    })

    it('should rebalance', async() => {
      let tmpGap = gap
      for (let i = 99; i >= 92; i--) {
        let target = roomTracks[i]
        await service.move(room.id, target.trackId, roomOwner.id, null, tmpGap)
        tmpGap /= 2
        let t = await service.findByRoomTrack(room.id, target.trackId)
      }
      let ts = await service.findByRoom(room.id)
      let t = ts[0]
      expect(t.trackId).eq(tracks[92].id)
      expect(t.position).eq(1)
      expect(tmpGap).eq(1)

      await expect(service.move(room.id, t.trackId, roomOwner.id, null, tmpGap))
        .rejects.toBeInstanceOf(ConflictException)

      expect(await service.rebalanceRoomTracks(room.id, roomOwner.id)).toBeUndefined()
      ts = await service.findByRoom(room.id)
      for(let [i, t] of ts.entries()) {
        expect(t.position).eq(gap * (i + 1))
      }
    })
  })
});
