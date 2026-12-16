import { ApiProperty } from "@nestjs/swagger"

export class PlayListResponseDto {
    @ApiProperty({
        description: "Uniqe ID for Playlist",
        example: "uuid-for-playlist"
    })
    id: string

    
    @ApiProperty({
        description: "Playlist name",
        example: "Relax Song"
    })
    name: string


    @ApiProperty({
        description: "Playlist Owner ID",
        example: "uuid-for-user-is-owner-this-playlist"
    })
    owner: string


    @ApiProperty({
        description: "Descript for playlist",
        example: "Song from 90's"
    })
    describe?: string


    @ApiProperty({
        description: "Keep traks Id",
        example: "['track-uuid-001', 'track-uuid-002', 'track-uuid-003']"
    })
    trackIds: string[] = []
}