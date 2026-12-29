import { ApiPropertyOptional } from "@nestjs/swagger"
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class QueryRoomDto {

  @ApiPropertyOptional({ description: "genres of music room", example: "Rock" })
  @IsOptional()
  @IsString()
  genre?: string

  @ApiPropertyOptional({ description: "Page number for pagination" })
  @IsOptional()
  @IsInt()
  @Min(0)
  page?: number

  @ApiPropertyOptional({ description: "Page size for pagination" })
  @IsOptional()
  @IsInt()
  @Min(0)
  size?: number
}
