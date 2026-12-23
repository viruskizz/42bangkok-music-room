import { PartialType } from '@nestjs/swagger';
import { CreateTrackDto } from './create-track.dto.js';

export class UpdateTrackDto extends PartialType(CreateTrackDto) {
  constructor(dto: Partial<UpdateTrackDto>) {
    super(dto)
    Object.assign(this, dto);
  }
}
