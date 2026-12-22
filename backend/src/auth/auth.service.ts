import { ConflictException, Injectable, NotFoundException, NotImplementedException, UnauthorizedException } from '@nestjs/common';
import { AuthRegisterDto } from './dto/auth-register.dto.js';
import { randomBytes } from 'node:crypto';
import * as bcrypt from 'bcrypt'
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { AuthLoginDto } from './dto/auth-lotin.dto.js';
import { UsersService } from '../users/users.service.js';
import { User } from '../users/entities/user.entity.js';
import { QueryFailedError } from 'typeorm'


@Injectable()
export class AuthService {

    private SALT_ROUNDS: number = 12

    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly usersService: UsersService
    ) {}

    async register(authRegisterDto: AuthRegisterDto): Promise<AuthResponseDto> {
        try {
            const { password } = authRegisterDto
            const hashedPassword = await bcrypt.hash(password, this.SALT_ROUNDS)
            authRegisterDto.password = hashedPassword
            const user: User = await this.usersService.createUser(authRegisterDto)
            const tokens = await this.generateTokens(user.id, user.email)
            await this.updateRefreshToken(user.id, tokens.refreshToken)
            
            const userResponse = {
                id: user.id,
                email: user.email
            }
            const response = new AuthResponseDto()
            response.accessToken = tokens.accessToken
            response.refreshToken = tokens.refreshToken
            response.user = userResponse
            return response
        } catch (error: unknown) {
            if (error instanceof QueryFailedError) {
                throw new ConflictException()
            }
            throw error
        }
    }

    async login(authLoginDto: AuthLoginDto): Promise<AuthResponseDto>{

        const user = await this.usersService.findOneByEmail(authLoginDto.email)

        if(user === null) {
            throw new UnauthorizedException('User not found')
        }

        const isPasswordMatch = await bcrypt.compare(authLoginDto.password, user.password)
        if (!isPasswordMatch) {
            throw new UnauthorizedException('Password not match')
        }

        const tokens = await this.generateTokens(user.id, user.email)
        await this.updateRefreshToken(user.id, tokens.refreshToken)

        return {
            ...tokens,
            user: user
        }
    }

    async logout(userId: string): Promise<void> {
        const user = await this.usersService.findOneById(userId)
        // user.refreshToken = null
        await this.usersService.updateRefreshToken(userId, null)

        // throw new NotImplementedException()
    }

    async refreshTokens(userId: string): Promise<AuthResponseDto>{

        const user = await this.usersService.findOneById(userId)

        // if(!user) throw new UnauthorizedException('User not found')

        const tokens = await this.generateTokens(user.id, user.email)
        await this.updateRefreshToken(user.id, tokens.refreshToken)

        return {
            ...tokens,
            user
        }
    }

    private async generateTokens(userId: string, email: string)
        : Promise<{ accessToken: string; refreshToken: string }> 
    {
        const payload = { sub: userId, email }
        const refreshId = randomBytes(16).toString('hex')
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, { expiresIn: '15m' }),
            this.jwtService.signAsync(
                {...payload, refreshId},
                {
                    expiresIn: '7d',
                    secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET')
                }
            )
        ])
        return {accessToken, refreshToken}
    }

    private async updateRefreshToken(userId: string, refreshToken: string | null)
        : Promise<void>
    {
        const token = refreshToken 
                ? await bcrypt.hash(refreshToken, this.SALT_ROUNDS) 
                : null
        await this.usersService.updateRefreshToken(
            userId, 
            token
        )
    }
}
