import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"

export class RoomCreateDto {

    @ApiProperty({
        description: "Room name",
        example: "Handsome Cadet Music Room Party"
    })
    name: string

    @ApiProperty({
        description: "User ID reference for room owner",
        example: "uuid_for_user_is_owner_of_room"
    })
    owner: string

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