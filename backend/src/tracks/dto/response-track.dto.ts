import { ApiProperty } from "@nestjs/swagger"
import { ResponseBaseDto } from "../../common/dto/response-base.dto.js"

export class ResponseTrackDto
  extends ResponseBaseDto<ResponseTrackDto> {

  @ApiProperty({description: "Track title", example:"Hotel California"})
  title: string

  @ApiProperty({description: "Track author", example: 'The Eagles'})
  author: string | null

  @ApiProperty({description: "Track genre", example: 'classic rock'})
  genre: string | null

  @ApiProperty({description: "Track duration in millisec", example: 265000})
  durationMs: number | null

  @ApiProperty({description: "Track url", example: 'https://www.youtube.com/watch?v=dLl4PZtxia8'})
  src: string

  constructor(dto: Partial<ResponseTrackDto>) {
    super(dto)
    Object.assign(this, dto);
  }
}