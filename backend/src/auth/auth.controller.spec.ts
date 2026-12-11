import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { AuthRegisterDto } from './dto/auth-register.dto.js';

describe('AuthController', () => {
  let authController: AuthController;
  let authServiceMock = {
    register: vi.fn().mockResolvedValue(new AuthResponseDto())
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authServiceMock }]
    }).compile();

    authController = module.get(AuthController);
  });

  it('should be defined', () => {
    expect(authController).toBeDefined();
  });

  describe('register', () => {
    it('register should return AuthResponseDto', async() => {

      const register: AuthRegisterDto = new AuthRegisterDto()
      register.email = "testemail@example.abc"
      register.password = "hello"

      const response = await authController.register(register)

      expect(authServiceMock.register).toHaveBeenCalledWith(register)
      expect(response).instanceOf(AuthResponseDto)
    })
  })
});
