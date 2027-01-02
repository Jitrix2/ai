
export type CharacterProfile = {
  schemaVersion: 1;

  identity: {
    name: string;
    age?: number;
    gender?: string;
    description: string;
    avatarUrl?: string;
  };

  personality: {
    traits: {
      presetIds: string[];
      custom: string[];
    };
    temperament?: string;
    strengths: string[];
    weaknesses: string[];
    values: string[];
  };

  background: {
    biography?: string;
    occupation?: string;
    education?: string;
    interests: string[];
    importantEvents: string[];
  };

  communication: CommunicationSettings;

  behavior: {
    principles: string[];
    habits: string[];
    reactions: string[];
    rules: string[];
  };

  relationshipDefaults: {
    openness: number;
    friendliness: number;
    trust: number;
    emotionalDistance: number;
  };

  scenario: {
    setting?: string;
    initialSituation: string;
    relationshipContext?: string;
  };

  greeting: {
    firstMessage: string;
    alternativeGreetings: string[];
  };

  instructions: {
    systemInstructions: string;
    restrictions: string[];
  };

  metadata: {
    tags: string[];
    category: string;
    contentRating: string;
    locale: string;
  };
};

export type CommunicationSettings = {
  style: 'natural_chat';
  immersion: 'medium' | 'high';
  emotionalExpressiveness: 'low' | 'moderate' | 'high' | 'adaptive';
  initiative: 'passive' | 'balanced' | 'active';
  responseLength: 'short' | 'medium' | 'long' | 'adaptive';
  roleplay: {
    enabled: boolean;
    format: 'adaptive';
  };
  emojiUsage: 'none' | 'rare' | 'moderate' | 'frequent' | 'character_dependent';
  humor: 'none' | 'light' | 'sarcastic' | 'dark' | 'character_dependent';
  customInstructions: string[];
};

export interface PromptMemoryItem {
  id: string;
  content: string;
  category: 'profile' | 'episodic' | 'relationship' | 'contextual' | 'character';
  source: string;
  confidence: number;
  priority: number;
  createdAt: string;
  updatedAt?: string;
}

export interface PromptMemoryContext {
  enabled: boolean;
  items: PromptMemoryItem[];
}

export interface PromptRelationshipContext {
  openness: number;
  friendliness: number;
  trust: number;
  emotionalDistance: number;
}

export interface TemporaryPromptInstructions {
  language?: string;
  style?: string;
  responseLength?: string;
  roleplay?: string;
}

export interface PromptConversationContext {
  scenario?: string;
  currentSituation?: string;
}

export interface PromptBuildInput {
  character: {
    id: string;
    versionId: string;
    profile: CharacterProfile;
  };

  conversation: {
    language: string;
    settings: CommunicationSettings;
  };

  memory?: PromptMemoryContext;

  relationship?: PromptRelationshipContext;

  temporaryInstructions?: TemporaryPromptInstructions;

  context?: PromptConversationContext;
}

export interface BuiltCharacterPrompt {
  systemPrompt: string;
  characterId: string;
  characterVersionId: string;
  promptVersion: string;
}
