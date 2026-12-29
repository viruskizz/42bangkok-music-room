import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class UpdateRoomDto {
    @ApiProperty({
      description: "Room title",
      example: "Handsome Cadet Music Room Party"
    })
    @IsNotEmpty()
    @IsString()
    title: string
  
    @ApiPropertyOptional({
      description: "Description for room",
      example: "This room is Thai Rock Music enjoy to join"
    })
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    description?: string
  
    @ApiPropertyOptional({
      description: "genres of music room",
      example: "Rock"
    })
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    genre?: string
}
