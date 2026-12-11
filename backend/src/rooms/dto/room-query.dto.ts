import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"

export class RoomQueryDto {

    @ApiPropertyOptional({
        description: "genres of music room",
        example: "Rock"
    })
    genre?: string

    @ApiPropertyOptional({
        description: "filter user joined in room"
    })
    member?: string
}