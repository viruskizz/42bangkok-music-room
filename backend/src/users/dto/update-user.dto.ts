import { ApiPropertyOptional } from "@nestjs/swagger"
import { IsOptional, IsString } from "class-validator"

export class UpdateUserDto {
    @ApiPropertyOptional({
        description: "RefreshToken",
        example: "RefreshToken"
    })
    @IsString()
    @IsOptional()
    refreshToken?: string

}