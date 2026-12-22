import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from '../src/auth/auth.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../src/users/entities/user.entity.js';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../src/users/users.module.js';


describe('AuthController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        AuthModule,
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
        // TypeOrmModule.forFeature([User]),
        // JwtModule.registerAsync({
        //   inject: [ConfigService],
        //   useFactory: (configService: ConfigService) => ({
        //     secret: configService.get<string>('JWT_SECRET') ?? 'defaultsecretoflockdoor2026',
        //     signOptions: {
        //       expiresIn: Number(configService.get<number>('JWT_EXPRIES_IN') || 900)
        //     }
        //   })
        // }),
        // UsersModule
      ],
    })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true
        }
      })
    )
    await app.init();

  });

  describe('/register (POST)', () => {

    it('should be register ', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: "test@abc.com", password: "password" })
        .expect(201)
    });

    it('should conflict with existing email', async () => {

      // arrange
      const data = { email: "test@abc.com", password: "password" }
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(data)
        .expect(201)

      // act
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(data)
        .expect(409)
    })

    it('should bad request with password less then 8', () => {
      const data = { email: "test@abc.com", password: "passwor" }
      return request(app.getHttpServer())
        .post('/auth/register')
        .send(data)
        .expect(400)
    })
  })

  afterEach(async () => {
    await app.close();
  });
});
