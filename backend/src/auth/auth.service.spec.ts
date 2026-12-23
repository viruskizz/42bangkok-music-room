import { Test } from "@nestjs/testing"
import { AuthService } from "./auth.service.js"
import { DataSource } from "typeorm"
import { TypeOrmModule } from "@nestjs/typeorm"
import { User } from "../users/entities/user.entity.js"
import { JwtModule } from "@nestjs/jwt"
import { AuthResponseDto } from "./dto/auth-response.dto.js"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { UsersModule } from "../users/users.module.js"
import { AuthRegisterDto } from "./dto/auth-register.dto.js"


describe('AuthService', () => {
  let authService: AuthService
  let dataSource: DataSource
  // let usersService: UsersService

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env'
        }),
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          entities: [User],
          synchronize: true,
          dropSchema: true
        }),
        TypeOrmModule.forFeature([User]),
        JwtModule.registerAsync({
          inject: [ConfigService],
          useFactory: (configService: ConfigService) => ({
            secret: configService.get<string>('JWT_SECRET') ?? 'defaultsecretoflockdoor2026',
            signOptions: {
              expiresIn: Number(configService.get<number>('JWT_EXPRIES_IN') || 900)
            }
          })
        }),
        UsersModule
      ],
      providers: [
        AuthService,
      ]
    }).compile()

    authService = moduleRef.get<AuthService>(AuthService);
    // usersService = moduleRef.get<UsersService>(UsersService);
      afterEach(async () => {
    if (dataSource?.isInitialized) {
      await dataSource.destroy()
    }
  })
  })

  it('should be defined', () => {
    expect(authService).toBeDefined();
  });

  describe('register', () => {
    it('should register', async() => {
      const email = "handsome@cadet.in.th"
      const password = "testpassword"

      const authRegisterDto = new AuthRegisterDto()
      authRegisterDto.email = email
      authRegisterDto.password = password

      const res = await authService.register(authRegisterDto)

      expect(res).toBeInstanceOf(AuthResponseDto)
      expect(res.user.email).eq(email)
      expect(res.user.id).toBeDefined()
      expect(res.accessToken).toBeDefined()
      expect(res.refreshToken).toBeDefined()
    })
  })

  afterEach(async () => {
    if (dataSource?.isInitialized) {
      await dataSource.destroy()
    }
  })

})