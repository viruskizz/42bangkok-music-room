import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersModule } from '../users/users.module.js';
import { UsersService } from '../users/users.service.js';
import { JwtStrategy } from './strategies/jwt.strategy.js';
import { RefreshTokenStrategy } from './strategies/refresh-token.strategy.js';

@Module({
  imports: [    
    PassportModule.register({ defaultStrategy: 'jwt' }),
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
  controllers: [AuthController],
  providers: [AuthService, UsersService, JwtStrategy, RefreshTokenStrategy]
})
export class AuthModule {}
