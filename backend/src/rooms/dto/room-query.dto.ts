import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsOptional, IsString } from 'class-validator';

export class RoomQueryDto {

    @IsOptional()
    @IsString()
    @ApiPropertyOptional({
        description: "genres of music room",
        example: "Rock"
    })
    genre?: string

    @IsOptional()
    @IsString()
    @ApiPropertyOptional({
        description: "filter user joined in room"
    })
    member?: string
}
