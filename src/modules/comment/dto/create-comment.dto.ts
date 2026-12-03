import { IsString, Length, IsInt, Min, Max, IsNotEmpty } from 'class-validator';

export class CreateCommentDto {
  @IsNotEmpty()
  @IsString({ message: 'Comment text must be a string' })
  @Length(5, 1024, { message: 'Text length must be between 5 and 1024 characters' })
  public text!: string;

  @IsNotEmpty()
  @IsInt({ message: 'Rating must be an integer' })
  @Min(1, { message: 'Rating must be at least 1' })
  @Max(5, { message: 'Rating must be no more than 5' })
  public rating!: number;
}
