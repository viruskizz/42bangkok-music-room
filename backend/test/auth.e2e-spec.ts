import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from '../src/auth/auth.module.js';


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

      ],
    }).compile();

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
          .send({email: "test@abc.com", password: "password"})
          .expect(201)
      });

      it('should conflict with existing email', async() => {
        
        // arrange
        const data = {email: "test@abc.com", password: "password"}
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
        const data = {email: "test@abc.com", password: "passwor"}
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
