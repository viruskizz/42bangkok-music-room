import { ApiProperty } from "@nestjs/swagger"
// import { Role } from "../../../prisma/generated/enums.js"

export class AuthResponseDto {
    
    @ApiProperty({
        description: 'access token',
        example: 'er0084okow049fokoekdpoeoekfo0e8eueu3jddir8jold'
    })
    accessToken: string

    @ApiProperty({
        description: 'refresh token',
        example: 'er0084okow049fokoekdpoeoekfo0e8eueu3jddir8jold'
    })
    refreshToken: string

    @ApiProperty({
        description: 'User property',
        example: {
            id: '32500833-a800-44b5-ac72-4e20ec7aad17',
            email: 'example@example.com',
        }
    })
    user: {
        id: string
        email: string
    }

}