import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { AuthRegisterDto } from './dto/auth-register.dto.js';
import { randomBytes, randomUUID } from 'node:crypto';
import * as bcrypt from 'bcrypt'
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { AuthLoginDto } from './dto/auth-lotin.dto.js';
import { UsersService } from '../users/users.service.js';
import { User } from '../users/User.js';


@Injectable()
export class AuthService {

    private SALT_ROUNDS: number = 12

    constructor(
        private jwtService: JwtService,
        private configService: ConfigService,
        private usersService: UsersService
    ){
        this.seedUsers()
    }

    async seedUsers(){
        for(let i = 1; i < 11; i++) {
            let authRegisterDto: AuthRegisterDto = new AuthRegisterDto()
            authRegisterDto.email = `user_${i}@example.com`
            const hashPassword = await bcrypt.hash(`password_${i}`, this.SALT_ROUNDS)
            authRegisterDto.password = hashPassword
            this.usersService.createUser(authRegisterDto)
        }
    }

    async register(authRegisterDto: AuthRegisterDto): Promise<AuthResponseDto> {
        const { email, password } = authRegisterDto
        const existingUser = await this.usersService.findUserByEmail(email)
        if (existingUser) throw new ConflictException('User with this email already existed')
        try {
            const hashedPassword = await bcrypt.hash(password, this.SALT_ROUNDS)
            authRegisterDto.password = hashedPassword
            const user: User = await this.usersService.createUser(authRegisterDto)
            const tokens = await this.generateTokens(user.id, user.email)
            await this.updateRefreshToken(user.id, tokens.refreshToken)
            return {...tokens, user: user.userResponseSafety()}
        } catch (error) {
            throw error
        }
    }

    async login(authLoginDto: AuthLoginDto): Promise<AuthResponseDto>{

        const user = await this.usersService.findUserByEmail(authLoginDto.email)

        if(user === undefined) {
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
            user: user.userResponseSafety()
        }
    }

    async logout(userId: string): Promise<void> {
        const user = await this.usersService.findUserById(userId)
        if (!user) throw new UnauthorizedException('User not found')
        user.refreshToken = null
    }

    async refreshTokens(userId: string): Promise<AuthResponseDto>{

        const user = await this.usersService.findUserById(userId)

        if(!user) throw new UnauthorizedException('User not found')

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

    private async updateRefreshToken(userId: string, refreshToken: string)
        : Promise<void>
    {
        const user = await this.usersService.findUserById(userId)
        if (user === undefined) throw new NotFoundException("User not found")
        user.refreshToken = await bcrypt.hash(refreshToken, this.SALT_ROUNDS)
    }
}
