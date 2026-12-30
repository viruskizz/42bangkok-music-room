import { ApiProperty } from "@nestjs/swagger";
import { ResponseBaseDto } from "../../common/dto/response-base.dto.js";
import { ResponseUserDto } from "../../users/dto/response-user.dto.js";
import { ResponseRoomTrackDto } from "./response-room-track.dto.js";


export class ResponseRoomDto extends ResponseBaseDto{

    @ApiProperty({description: "Room title", type: String, example: "Handsome Cadet"})
    title: string

    @ApiProperty({description: "Room description", type: String, example: "Room for hansome cadet, enjoined"})
    description: string | null

    @ApiProperty({description: "Room genre", type: String, example: "AI Music Rock"})
    genre: string | null

    @ApiProperty({description: "Room owner", type: String, format: 'uuid'})
    owner: string

    @ApiProperty({description: "Room members", type: () => [ResponseUserDto]})
    members: ResponseUserDto[]

    @ApiProperty({description: "Room tracks", type: () => [ResponseRoomTrackDto]})
    tracks: ResponseRoomTrackDto[]

}
