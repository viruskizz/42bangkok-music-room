import { ApiProperty } from "@nestjs/swagger";
import { ResponseTrackDto } from "../../tracks/dto/response-track.dto.js";

export class ResponseRoomTrackDto extends ResponseTrackDto {
    @ApiProperty({description: "Track positioin", example:"255"})
    position: number
}