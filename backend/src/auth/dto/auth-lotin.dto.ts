import { ApiProperty } from "@nestjs/swagger"
import { IsEmail, IsNotEmpty, IsString } from "class-validator"


export class AuthLoginDto {
    
    @ApiProperty({
        description: 'User email address',
        example: 'user_1@example.com'
    })
    @IsEmail({}, { message: 'Please provide avalid email address' })
    @IsNotEmpty({ message: 'Email is required' })
    email: string
    
    @ApiProperty({
        description: 'User password',
        example: 'password_1'
    })
    @IsString()
    @IsNotEmpty({ message: 'Password is required' })
    password: string
}