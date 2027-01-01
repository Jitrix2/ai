import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service.js';
import { CharacterProfileValidatorService } from '../character-profile-validator/character-profile-validator.service.js';

interface CharacterRow {
  id: string;
  creator_id: string;
  character_type: 'system' | 'public_user' | 'private_user';
  display_name: string;
  version_id: string;
  version_number: number;
  profile_data: unknown;
}

export interface LoadedCharacter {
  id: string;
  creatorId: string;
  characterType: 'system' | 'public_user' | 'private_user';
  displayName: string;
  versionId: string;
  versionNumber: number;
  profile: Record<string, unknown>;
}

@Injectable()
export class CharacterLoaderService {
  constructor(
    private readonly database: DatabaseService,
    private readonly profileValidator: CharacterProfileValidatorService,
  ) {}

  async loadPublishedCharacter(
    characterId: string,
    requestingUserId: string,
  ): Promise<LoadedCharacter> {
    const result = await this.database.query<CharacterRow>(
      `
        SELECT
          c.id,
          c.creator_id,
          c.character_type,
          c.display_name,
          cv.id AS version_id,
          cv.version_number,
          cv.profile_data
        FROM characters c
        INNER JOIN character_versions cv
          ON cv.character_id = c.id
         AND cv.id = c.current_version_id
        WHERE c.id = $1
          AND c.deleted_at IS NULL
          AND c.status = 'published'
          AND cv.status = 'published'
          AND (
            c.character_type IN ('system', 'public_user')
            OR (
              c.character_type = 'private_user'
              AND c.creator_id = $2
            )
          )
        LIMIT 1
      `,
      [characterId, requestingUserId],
    );

    const character = result.rows[0];

    if (!character) {
      throw new NotFoundException('Character not found');
    }

    this.profileValidator.validateOrThrow(character.profile_data);

    return {
      id: character.id,
      creatorId: character.creator_id,
      characterType: character.character_type,
      displayName: character.display_name,
      versionId: character.version_id,
      versionNumber: character.version_number,
      profile: character.profile_data,
    };
  }
}