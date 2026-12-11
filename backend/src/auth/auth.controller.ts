import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { AuthRegisterDto } from './dto/auth-register.dto.js';
import { AuthService } from './auth.service.js';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Http2ServerRequest } from 'http2';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { AuthLoginDto } from './dto/auth-lotin.dto.js';
import { RefreshTokenGuard } from './guards/refrest-token.guard.js';
import { GetUser } from '../common/decorators/get-user.decorator.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';

@Controller('auth')
export class AuthController {

    constructor ( private authService: AuthService ) {}

    @Post('register')
    @ApiOperation({
        summary: "Register a new User",
    })
    @HttpCode(201)
    @ApiResponse({
        status: 201,
        description: 'User successfully registered',
        type: AuthResponseDto
    })
    @ApiResponse({
        status: 409,
        description: "User already existed"
    })
    async register(@Body() authRegisterDto: AuthRegisterDto)
    : Promise<AuthResponseDto> {
        return this.authService.register(authRegisterDto)
    }


    @Post('login')
    @ApiOperation({
        summary: "Login User with Email and Password"
    })
    @ApiResponse({
        type: AuthResponseDto
    })
    async login(@Body() authLoginDto: AuthLoginDto)
    : Promise<AuthResponseDto> {
        return this.authService.login(authLoginDto)
    }


    @Post('logout')
    @UseGuards(JwtAuthGuard)
    async logout(@GetUser('id') userId: string): Promise<{ message: string;}> {
        await this.authService.logout(userId)
        return { message: 'Successfully logged out' }
    }

    
    @Post('refresh')
    @UseGuards(RefreshTokenGuard)
    async refreshToken(@GetUser('id') userId: string)
    : Promise<AuthResponseDto>{
        return this.authService.refreshTokens(userId)
    }

}
