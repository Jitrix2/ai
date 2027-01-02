import { Module } from '@nestjs/common';
import { CharacterLoaderService } from './character-loader/character-loader.service.js';
import { CharacterProfileValidatorService } from './character-profile-validator/character-profile-validator.service.js';
import { CharacterPromptBuilderService } from './character-prompt-builder/character-prompt-builder.service.js';

@Module({
  providers: [
    CharacterLoaderService,
    CharacterProfileValidatorService,
    CharacterPromptBuilderService,
  ],
  exports: [
    CharacterLoaderService,
    CharacterProfileValidatorService,
    CharacterPromptBuilderService,
  ],
})
export class CharactersModule {}
