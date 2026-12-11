import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsNotEmpty, IsOptional, IsString } from "class-validator"

export class RoomCreateDto {

    @ApiProperty({
        description: "Room name",
        example: "Handsome Cadet Music Room Party"
    })
    @IsNotEmpty()
    name: string

    // @ApiProperty({
    //     description: "User ID reference for room owner",
    //     example: "uuid_for_user_is_owner_of_room"
    // })
    // @IsNotEmpty()
    // owner: string

    @ApiPropertyOptional({
        description: "Description for room",
        example: "This room is Thai Rock Music enjoy to join"
    })
    @IsOptional()
    @IsNotEmpty()
    description?: string

    @ApiPropertyOptional({
        description: "genres of music room",
        example: "Rock"
    })
    @IsOptional()
    @IsNotEmpty()
    genre?: string
}