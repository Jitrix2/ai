
import { Injectable } from '@nestjs/common';
import type {
  BuiltCharacterPrompt,
  PromptBuildInput,
} from './character-prompt-builder.types.js';

import {
  buildApplicationRulesTemplate,
  buildBehaviorTemplate,
  buildCharacterIdentityTemplate,
  buildCommunicationTemplate,
  buildCustomInstructionsTemplate,
  buildLanguageTemplate,
  buildMemoryTemplate,
  buildPersonalityTemplate,
  buildRelationshipTemplate,
  buildScenarioTemplate,
} from './character-prompt-builder.templates.js';

@Injectable()
export class CharacterPromptBuilderService {
  private readonly promptVersion = '1.0.0';

  build(input: PromptBuildInput): BuiltCharacterPrompt {
    const { character, conversation } = input;
    const profile = character.profile;

    const sections = [
      buildApplicationRulesTemplate(),
      buildCharacterIdentityTemplate(profile),
      buildCustomInstructionsTemplate(profile),
      buildPersonalityTemplate(profile),
      buildBehaviorTemplate(profile),
      buildCommunicationTemplate(conversation.settings, profile),
      buildLanguageTemplate(
        conversation.language,
        input.temporaryInstructions,
      ),
      buildMemoryTemplate(input.memory),
      buildRelationshipTemplate(input.relationship),
      buildScenarioTemplate(profile, input.context),
    ];

    const systemPrompt = sections
      .filter((section) => section.trim().length > 0)
      .join('\n\n');

    return {
      systemPrompt,
      characterId: character.id,
      characterVersionId: character.versionId,
      promptVersion: this.promptVersion,
    };
  }
}
