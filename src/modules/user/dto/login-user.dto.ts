import { IsEmail, IsNotEmpty, IsString, Length } from 'class-validator';

export class LoginUserDto {
  @IsNotEmpty()
  @IsEmail({}, { message: 'Email must be a valid email address' })
  public email!: string;

  @IsNotEmpty()
  @IsString({ message: 'Password must be a string' })
  @Length(6, 12, { message: 'Password length must be between 6 and 12 characters' })
  public password!: string;
}
