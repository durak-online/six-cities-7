import { TLocation } from '../../../types/index.js';
import { IsNotEmpty, IsNumber, Max, Min } from 'class-validator';

export class LocationDto implements TLocation {
  @IsNotEmpty()
  @IsNumber({}, { message: 'Latitude must be a number' })
  @Min(-90) @Max(90)
  public latitude!: number;

  @IsNotEmpty()
  @IsNumber({}, { message: 'Longitude must be a number' })
  @Min(-180) @Max(180)
  public longitude!: number;
}
