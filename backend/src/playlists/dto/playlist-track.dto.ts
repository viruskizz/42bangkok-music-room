import { ApiProperty, ApiResponse } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class PlaylistTrackDto {
    @IsNotEmpty()
    @ApiProperty({
        description: "Track ID",
        example: "track-uuid-for-add-or-remove-playlist"
    })
    id: string
}