import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class RoomResponseDto {
    @ApiProperty({
        description: "Uniqe ID for room",
        example: "uuid_for_room"
    })
    id: string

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

    @ApiProperty({
        description: "Description for room",
        example: "This room is Thai Rock Music enjoy to join"
    })
    description: string | null

    @ApiProperty({
        description: "genres of music room",
        example: "Rock"
    })
    genre: string | null

    @ApiProperty({
        description: "member of music room include owner",
        example: "[uuid1, uuid2, uuid3]"
    })
    members: string[]

}