import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Ajv2020, type ValidateFunction } from 'ajv/dist/2020.js';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const require = createRequire(import.meta.url);
const addFormats = require('ajv-formats') as (ajv: Ajv2020) => void;

@Injectable()
export class CharacterProfileValidatorService {
  private readonly validateProfile: ValidateFunction;

  constructor() {
    const schemaPath = resolve(
      process.cwd(),
      '..',
      'docs',
      'schemas',
      'character-profile.schema.json',
    );

    const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));

    const ajv = new Ajv2020({
      allErrors: true,
      strict: true,
      validateFormats: true,
    });

    addFormats(ajv);

    this.validateProfile = ajv.compile(schema);
  }

  validateOrThrow(profile: unknown): asserts profile is Record<string, unknown> {
    if (this.validateProfile(profile)) {
      return;
    }

    const errors = (this.validateProfile.errors ?? [])
      .map((error) => {
        const path = error.instancePath || '/';
        return `${path}: ${error.message ?? 'неверное значение'}`;
      })
      .join('; ');

    throw new InternalServerErrorException(
      `Character profile validation failed: ${errors}`,
    );
  }
}