import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class RoomUpdateDto {

    @ApiPropertyOptional({
        description: "Room name",
        example: "Handsome Cadet Music Room Party"
    })
    name?: string

    @ApiPropertyOptional({
        description: "Description for room",
        example: "This room is Thai Rock Music enjoy to join"
    })
    description?: string

    @ApiPropertyOptional({
        description: "genres of music room",
        example: "Rock"
    })
    genre?: string

}