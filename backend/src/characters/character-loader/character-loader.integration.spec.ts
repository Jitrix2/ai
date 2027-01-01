
import 'dotenv/config';
import { Pool } from 'pg';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';

import { CharacterLoaderService } from './character-loader.service.js';
import { CharacterProfileValidatorService } from '../character-profile-validator/character-profile-validator.service.js';
import type { DatabaseService } from '../../database/database.service.js';
describe.skipIf(process.env.RUN_DB_INTEGRATION_TESTS !== '1')(
  'CharacterLoaderService PostgreSQL integration',
  () => {
  it('loads a published character from PostgreSQL', async () => {
    const pool = new Pool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT ?? 5432),
      user: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      max: 1,
    });

    const client = await pool.connect();
    let transactionStarted = false;

    try {
      await client.query('BEGIN');
      transactionStarted = true;

      const characterId = randomUUID();
      const creatorId = randomUUID();
      const versionId = randomUUID();

      const profile = JSON.parse(
        readFileSync(
          resolve(
            process.cwd(),
            '..',
            'tests',
            'fixtures',
            'valid-character-profile.json',
          ),
          'utf8',
        ),
      );

      await client.query(
        `
          INSERT INTO characters (
            id, creator_id, character_type, status, display_name
          )
          VALUES ($1, $2, 'system', 'draft', $3)
        `,
        [characterId, creatorId, 'Александра'],
      );

      await client.query(
        `
          INSERT INTO character_versions (
            id, character_id, version_number,
            profile_data, status, created_by
          )
          VALUES ($1, $2, 1, $3::jsonb, 'published', $4)
        `,
        [versionId, characterId, JSON.stringify(profile), creatorId],
      );

      await client.query(
        `
          UPDATE characters
          SET status = 'published',
              current_version_id = $1
          WHERE id = $2
        `,
        [versionId, characterId],
      );

      await client.query('SET CONSTRAINTS ALL IMMEDIATE');

      const database = {
        query: (sql: string, values: unknown[] = []) =>
          client.query(sql, values),
      } as DatabaseService;

      const validator = new CharacterProfileValidatorService();
      const loader = new CharacterLoaderService(database, validator);

      const result = await loader.loadPublishedCharacter(
        characterId,
        randomUUID(),
      );

      expect(result.id).toBe(characterId);
      expect(result.creatorId).toBe(creatorId);
      expect(result.characterType).toBe('system');
      expect(result.displayName).toBe('Александра');
      expect(result.versionId).toBe(versionId);
      expect(result.versionNumber).toBe(1);
      expect(result.profile).toEqual(profile);
    } finally {
      if (transactionStarted) {
        await client.query('ROLLBACK');
      }

      client.release();
      await pool.end();
    }
  }, 20000);
});
