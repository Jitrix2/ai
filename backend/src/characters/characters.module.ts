import { Module } from '@nestjs/common';
import { CharacterLoaderService } from './character-loader/character-loader.service.js';
import { CharacterProfileValidatorService } from './character-profile-validator/character-profile-validator.service.js';

@Module({
  providers: [CharacterLoaderService, CharacterProfileValidatorService]
})
export class CharactersModule {}
