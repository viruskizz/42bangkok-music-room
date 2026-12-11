import { Test, TestingModule } from '@nestjs/testing';
import { RoomsController } from './rooms.controller.js';
import { RoomsService } from './rooms.service.js';
import { RoomResponseDto } from './dto/room-response.dto.js';
import { Room } from './models/room.model.js';
import { RoomCreateDto } from './dto/room-create.dto.js';

describe('RoomsController', () => {
  let controller: RoomsController;
  let service: RoomsService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoomsController],
      providers: [{
        provide: RoomsService,
        useValue: {
          createRoom: vi.fn()
        }
      }]
    }).compile();

    controller = module.get<RoomsController>(RoomsController);
    service = module.get<RoomsService>(RoomsService)
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create room', () => {
    it('should create room', async () => {
      vi.spyOn(service, 'createRoom').mockResolvedValue(new RoomResponseDto())

      expect(await controller.createRoom('userId', new RoomCreateDto()))
        .toBeInstanceOf(RoomResponseDto)
    })
  })
});
