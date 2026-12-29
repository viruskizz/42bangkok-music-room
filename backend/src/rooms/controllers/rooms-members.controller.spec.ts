import { Test, TestingModule } from '@nestjs/testing';
import { RoomsMembersController } from './rooms-members.controller.js';
import { RoomsMembersService } from '../services/rooms-members.service.js';

describe('RoomsController', () => {
  let controller: RoomsMembersController;
  let service: RoomsMembersService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoomsMembersController],
      providers: [{
        provide: RoomsMembersService,
        useValue: {
          join: vi.fn(),
          leave: vi.fn()
        }
      }]
    }).compile();

    controller = module.get<RoomsMembersController>(RoomsMembersController);
    service = module.get<RoomsMembersService>(RoomsMembersService)
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('join', () => {
    it('should join room', async () => {
      expect(await controller.join('room-uuid', 'user-uuid'))
        .toBeUndefined()
      expect(service.join).toHaveBeenCalledWith('room-uuid', 'user-uuid')
    })
  })

  describe('leave', () => {
    it('should leave', async () => {
      expect(await controller.leave('room-uuid', 'user-uuid'))
        .toBeUndefined()
      expect(service.leave).toHaveBeenCalledWith('room-uuid', 'user-uuid')
    })
  })
});
