import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayNotEmpty,
  IsArray, IsBoolean,
  IsIn, IsInt,
  IsNumber, IsOptional,
  IsString,
  Length, Matches,
  Max, Min,
  ValidateNested
} from 'class-validator';
import { CITY_LOCATIONS, CONVENIENCES, HOUSING_TYPES, IMAGE_PATH_RE } from '../../../constants/index.js';
import { TCity, TConvenience, THousingType, TLocation } from '../../../types/index.js';
import { Type } from 'class-transformer';
import { LocationDto } from './location.dto.js';

export class UpdateOfferDto {
  @IsOptional()
  @IsString({ message: 'Title must be a string' })
  @Length(10, 100, { message: 'Title length must be between 10 and 100 characters' })
  public title!: string;

  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  @Length(20, 1024, { message: 'Description length must be between 20 and 1024 characters' })
  public description!: string;

  @IsOptional()
  @IsIn(Object.keys(CITY_LOCATIONS), { message: 'City must be one of supported cities' })
  public city!: TCity;

  @IsOptional()
  @Matches(IMAGE_PATH_RE, { each: true, message: 'Preview url must be a valid image path' })
  public previewUrl!: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(6)
  @ArrayMaxSize(6)
  @Matches(IMAGE_PATH_RE, { each: true, message: 'Photo url must be a valid image path' })
  public photoUrls!: string[];

  @IsOptional()
  @IsBoolean({ message: 'Premium must be a boolean' })
  public isPremium!: boolean;

  @IsOptional()
  @IsString({ message: 'Housing type must be a string' })
  @IsIn([...HOUSING_TYPES], { message: 'Housing type must be one of supported housing types' })
  public housingType!: THousingType;

  @IsOptional()
  @IsInt({ message: 'Rooms count must be an integer' })
  @Min(1, { message: 'Rooms count must be at least 1' })
  @Max(8, { message: 'Rooms count must be no more than 8' })
  public roomsCount!: number;

  @IsOptional()
  @IsInt({ message: 'Guests count must be an integer' })
  @Min(1, { message: 'Guests count must be at least 1' })
  @Max(10, { message: 'Guests count must be no more than 10' })
  public guestsCount!: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Price must be a number' })
  @Min(100, { message: 'Price must be at least 1' })
  @Max(100_000, { message: 'Price must be no more than 100 000' })
  public price!: number;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsIn([...CONVENIENCES], { each: true, message: 'Each convenience must be one of supported conveniences' })
  public conveniences!: TConvenience[];

  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  public location!: TLocation;
}
