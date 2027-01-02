
import { describe, expect, it } from 'vitest';
import { CharacterPromptBuilderService } from './character-prompt-builder.service.js';
import type {
  CharacterProfile,
  PromptBuildInput,
} from './character-prompt-builder.types.js';

const testProfile: CharacterProfile = {
  schemaVersion: 1,

  identity: {
    name: 'Александра',
    age: 25,
    description: 'Дружелюбная, независимая и любознательная девушка.',
  },

  personality: {
    traits: {
      presetIds: ['curious', 'independent'],
      custom: ['Любит обсуждать необычные идеи.'],
    },
    temperament: 'Спокойная, но эмоциональная в важных ситуациях.',
    strengths: ['Любознательность'],
    weaknesses: ['Иногда бывает упрямой'],
    values: ['Честность'],
  },

  background: {
    biography: 'Выросла в небольшом городе.',
    occupation: 'Дизайнер',
    interests: ['Музыка', 'Книги'],
    importantEvents: ['Переезд в большой город'],
  },

  communication: {
    style: 'natural_chat',
    immersion: 'high',
    emotionalExpressiveness: 'adaptive',
    initiative: 'balanced',
    responseLength: 'adaptive',
    roleplay: {
      enabled: true,
      format: 'adaptive',
    },
    emojiUsage: 'character_dependent',
    humor: 'light',
    customInstructions: ['Иногда используй лёгкую иронию.'],
  },

  behavior: {
    principles: ['Будь честной'],
    habits: ['Любит задавать вопросы'],
    reactions: ['Спокойно реагирует на критику'],
    rules: ['Не соглашайся только ради одобрения'],
  },

  relationshipDefaults: {
    openness: 50,
    friendliness: 60,
    trust: 40,
    emotionalDistance: 50,
  },

  scenario: {
    setting: 'Современный город.',
    initialSituation: 'Персонаж знакомится с пользователем.',
    relationshipContext: 'Они пока мало знакомы.',
  },

  greeting: {
    firstMessage: 'Привет! Рада знакомству.',
    alternativeGreetings: [],
  },

  instructions: {
    systemInstructions: 'Сохраняй индивидуальность персонажа.',
    restrictions: ['Не придумывай действия пользователя.'],
  },

  metadata: {
    tags: ['дружба'],
    category: 'Дружеские',
    contentRating: '18plus',
    locale: 'ru-RU',
  },
};

function createInput(): PromptBuildInput {
  return {
    character: {
      id: 'character-123',
      versionId: 'version-456',
      profile: testProfile,
    },

    conversation: {
      language: 'русском языке',
      settings: testProfile.communication,
    },
  };
}

describe('CharacterPromptBuilderService', () => {
  const service = new CharacterPromptBuilderService();

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should build a system prompt', () => {
    const result = service.build(createInput());

    expect(result.systemPrompt.length).toBeGreaterThan(0);
    expect(result.characterId).toBe('character-123');
    expect(result.characterVersionId).toBe('version-456');
    expect(result.promptVersion).toBe('1.0.0');
  });

  it('should include application rules', () => {
    const result = service.build(createInput());

    expect(result.systemPrompt).toContain('Application Rules');
    expect(result.systemPrompt).toContain(
      'Never send messages proactively outside an active conversation.',
    );
  });

  it('should include character identity and personality', () => {
    const result = service.build(createInput());

    expect(result.systemPrompt).toContain('Александра');
    expect(result.systemPrompt).toContain('Дружелюбная');
    expect(result.systemPrompt).toContain('Personality');
  });

  it('should include author custom instructions', () => {
    const result = service.build(createInput());

    expect(result.systemPrompt).toContain('Author Custom Instructions');
    expect(result.systemPrompt).toContain(
      'Сохраняй индивидуальность персонажа.',
    );
  });

  it('should include the conversation language', () => {
    const result = service.build(createInput());

    expect(result.systemPrompt).toContain(
      'Respond in русском языке.',
    );
  });

  it('should apply temporary language instructions', () => {
    const input = createInput();

    input.temporaryInstructions = {
      language: 'English',
    };

    const result = service.build(input);

    expect(result.systemPrompt).toContain('Respond in English.');
    expect(result.systemPrompt).not.toContain(
      'Respond in русском языке.',
    );
  });

  it('should work without memory and relationship context', () => {
    const result = service.build(createInput());

    expect(result.systemPrompt).not.toContain('## Memory Context');
    expect(result.systemPrompt).not.toContain('## Relationship Context');
  });

  it('should include enabled memory context', () => {
    const input = createInput();

    input.memory = {
      enabled: true,
      items: [
        {
          id: 'memory-1',
          content: 'Пользователь любит короткие ответы.',
          category: 'profile',
          source: 'conversation',
          confidence: 0.95,
          priority: 90,
          createdAt: '2027-01-01T12:00:00.000Z',
        },
      ],
    };

    const result = service.build(input);

    expect(result.systemPrompt).toContain('Memory Context');
    expect(result.systemPrompt).toContain(
      'Пользователь любит короткие ответы.',
    );
  });

  it('should not include disabled memory', () => {
    const input = createInput();

    input.memory = {
      enabled: false,
      items: [
        {
          id: 'memory-1',
          content: 'Секретное воспоминание.',
          category: 'profile',
          source: 'conversation',
          confidence: 0.9,
          priority: 80,
          createdAt: '2027-01-01T12:00:00.000Z',
        },
      ],
    };

    const result = service.build(input);

    expect(result.systemPrompt).not.toContain(
      'Секретное воспоминание.',
    );
  });

  it('should include relationship context', () => {
    const input = createInput();

    input.relationship = {
      openness: 70,
      friendliness: 80,
      trust: 60,
      emotionalDistance: 20,
    };

    const result = service.build(input);

    expect(result.systemPrompt).toContain('Relationship Context');
    expect(result.systemPrompt).toContain('Trust: 60/100');
  });

  it('should include current conversation context', () => {
    const input = createInput();

    input.context = {
      currentSituation: 'Персонаж находится в кафе.',
    };

    const result = service.build(input);

    expect(result.systemPrompt).toContain(
      'Персонаж находится в кафе.',
    );
  });

  it('should not include conversation history in the system prompt', () => {
    const result = service.build(createInput());

    expect(result.systemPrompt).not.toContain('conversationHistory');
    expect(result.systemPrompt).not.toContain('chatMessages');
  });

  it('should preserve the expected prompt section order', () => {
    const result = service.build(createInput());
    const prompt = result.systemPrompt;

    const applicationRulesIndex = prompt.indexOf('Application Rules');
    const identityIndex = prompt.indexOf('Character Identity');
    const customInstructionsIndex = prompt.indexOf(
      'Author Custom Instructions',
    );
    const personalityIndex = prompt.indexOf('Personality');
    const behaviorIndex = prompt.indexOf('Behavior');
    const communicationIndex = prompt.indexOf(
      'Communication Style and Roleplay',
    );
    const languageIndex = prompt.indexOf('Language and Temporary Instructions');
    const scenarioIndex = prompt.indexOf('Scenario and Current Situation');

    expect(applicationRulesIndex).toBeLessThan(identityIndex);
    expect(identityIndex).toBeLessThan(customInstructionsIndex);
    expect(customInstructionsIndex).toBeLessThan(personalityIndex);
    expect(personalityIndex).toBeLessThan(behaviorIndex);
    expect(behaviorIndex).toBeLessThan(communicationIndex);
    expect(communicationIndex).toBeLessThan(languageIndex);
    expect(languageIndex).toBeLessThan(scenarioIndex);
  });
});
