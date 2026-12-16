import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsOptional } from "class-validator"

export class PlayListCreateDto {

    @IsNotEmpty()
    @ApiProperty({
        description: "Playlist name",
        example: "Relaxing"
    })
    name: string

    @IsOptional()
    @IsNotEmpty()
    @ApiProperty({
        description: "Playliat describe",
        example: "Music for heal you heart"
    })
    describe?: string | undefined
}