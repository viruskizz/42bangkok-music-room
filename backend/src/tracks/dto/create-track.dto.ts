import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Min,
} from 'class-validator';

export class CreateTrackDto {
  @ApiProperty({ description: 'Track title', example: 'Hotel California' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Track author', example: 'The Eagles', required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  author?: string;

  @ApiProperty({ description: 'Track genre', example: 'classic rock', required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  genre?: string;

  @ApiProperty({ description: 'Track duration in milliseconds', example: 265000, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  durationMs?: number;

  @ApiProperty({
    description: 'Track source (url of track)',
    example: 'https://www.youtube.com/watch?v=dLl4PZtxia8',
  })
  @IsUrl({ protocols: ['https', 'http'], require_protocol: true })
  src: string;

  constructor(dto: Partial<CreateTrackDto>) {
    Object.assign(this, dto);
  }
}
