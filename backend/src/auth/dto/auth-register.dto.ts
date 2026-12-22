import { ApiProperty } from "@nestjs/swagger"
import { IsEmail, IsNotEmpty, Matches, MinLength } from "class-validator"

export class AuthRegisterDto {
    @ApiProperty({
        description: "Email for Identity",
        example: "handsome_cadet@cadet.in.th"
    })
    @IsEmail({}, { message: 'Please provide a valid email address' })
    @IsNotEmpty({ message: 'Email is required' })
    email: string

    @ApiProperty({
        description: "Password"
    })
    @IsNotEmpty({ message: 'Password is required' })
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    // @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]$/, {
    //     message: "Password must contain at least on uppercase, one lowercase, one number and one special character"
    // })
    password: string

}