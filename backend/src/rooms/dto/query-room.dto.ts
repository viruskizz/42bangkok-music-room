import { ApiPropertyOptional } from "@nestjs/swagger"
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class QueryRoomDto {

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "genres of music room", example: "Rock" })
  genre?: string

  @ApiPropertyOptional({ description: "Page number for pagination" })
  @IsInt()
  @Min(0)
  page?: number

  @ApiPropertyOptional({ description: "Page size for pagination" })
  @IsInt()
  @Min(0)
  size?: number
}
