import { Test, TestingModule } from '@nestjs/testing';
import { InternalServerErrorException } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CharacterProfileValidatorService } from './character-profile-validator.service.js';

describe('CharacterProfileValidatorService', () => {
  let service: CharacterProfileValidatorService;

  const fixturePath = resolve(
    process.cwd(),
    '..',
    'tests',
    'fixtures',
    'valid-character-profile.json',
  );

  const validProfile = JSON.parse(
    readFileSync(fixturePath, 'utf8'),
  ) as Record<string, unknown>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CharacterProfileValidatorService],
    }).compile();

    service = module.get<CharacterProfileValidatorService>(
      CharacterProfileValidatorService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should accept a valid character profile', () => {
    expect(() => service.validateOrThrow(validProfile)).not.toThrow();
  });

  it('should reject a profile with missing required fields', () => {
    const invalidProfile = { ...validProfile };
    delete invalidProfile.identity;

    expect(() => service.validateOrThrow(invalidProfile)).toThrow(
      InternalServerErrorException,
    );
  });

  it('should reject a profile with additional properties', () => {
    const invalidProfile = {
      ...validProfile,
      unexpectedField: true,
    };

    expect(() => service.validateOrThrow(invalidProfile)).toThrow(
      InternalServerErrorException,
    );
  });

  it('should reject null as a profile', () => {
    expect(() => service.validateOrThrow(null)).toThrow(
      InternalServerErrorException,
    );
  });
});