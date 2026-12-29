import { Test, TestingModule } from '@nestjs/testing';
import { RoomsController } from './rooms.controller.js';
import { RoomsService } from '../services/rooms.service.js';
import { ResponseRoomDto } from '../dto/response-room.dto.js';
import { CreateRoomDto } from '../dto/create-room.dto.js';

describe('RoomsController', () => {
  let controller: RoomsController;
  // let service: RoomsService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoomsController],
      providers: [{
        provide: RoomsService,
        useValue: {
          create: vi.fn(() => new ResponseRoomDto())
        }
      }]
    }).compile();

    controller = module.get<RoomsController>(RoomsController);
    // service = module.get<RoomsService>(RoomsService)
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create room', () => {
    it('should create room', async () => {
      expect(await controller.create('userId', new CreateRoomDto()))
        .toBeInstanceOf(ResponseRoomDto)
    })
  })
});
