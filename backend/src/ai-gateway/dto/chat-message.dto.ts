
import { IsIn, IsString, IsNotEmpty, MaxLength, Matches } from 'class-validator';

export class ChatMessageDto {
  @IsIn(['user', 'assistant'])
  role!: 'user' | 'assistant';

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  @MaxLength(4000)
  content!: string;
}
