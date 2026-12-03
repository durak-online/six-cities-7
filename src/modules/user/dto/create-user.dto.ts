import { IsEmail, IsIn, IsNotEmpty, IsString, IsUrl, Length } from 'class-validator';
import { TUserType } from '../../../types/index.js';
import { USER_TYPES } from '../../../constants/index.js';

export class CreateUserDto {
  @IsNotEmpty()
  @IsString({ message: 'Name must be a string' })
  @Length(1, 15, { message: 'Name length must be between 1 and 15 characters' })
  public name!: string;

  @IsNotEmpty()
  @IsEmail({}, { message: 'Email must be a valid email address' })
  public email!: string;

  @IsUrl({}, { message: 'Photo url must be a valid url' })
  public photoUrl!: string;

  @IsNotEmpty()
  @IsString({ message: 'Password must be a string' })
  @Length(6, 12, { message: 'Password length must be between 6 and 12 characters' })
  public password!: string;

  @IsNotEmpty()
  @IsString({ message: 'User type must be a string' })
  @IsIn(USER_TYPES, { message: 'User type must be in supported user types' })
  public userType!: TUserType;
}
