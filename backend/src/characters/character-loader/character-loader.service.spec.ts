import { Test, TestingModule } from '@nestjs/testing';
import {
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CharacterLoaderService } from './character-loader.service.js';
import { DatabaseService } from '../../database/database.service.js';
import { CharacterProfileValidatorService } from '../character-profile-validator/character-profile-validator.service.js';

describe('CharacterLoaderService', () => {
  let service: CharacterLoaderService;
  let queryMock: ReturnType<typeof vi.fn>;
  let validateMock: ReturnType<typeof vi.fn>;

  const characterId = '11111111-1111-4111-8111-111111111111';
  const creatorId = '22222222-2222-4222-8222-222222222222';
  const otherUserId = '33333333-3333-4333-8333-333333333333';

  const profile = {
    schemaVersion: 1,
    identity: { name: 'Test character' },
  };

  const characterRow = {
    id: characterId,
    creator_id: creatorId,
    character_type: 'system' as const,
    display_name: 'Test character',
    version_id: '44444444-4444-4444-8444-444444444444',
    version_number: 1,
    profile_data: profile,
  };

  beforeEach(async () => {
    queryMock = vi.fn();
    validateMock = vi.fn();

    queryMock.mockResolvedValue({
      rows: [characterRow],
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CharacterLoaderService,
        {
          provide: DatabaseService,
          useValue: { query: queryMock },
        },
        {
          provide: CharacterProfileValidatorService,
          useValue: { validateOrThrow: validateMock },
        },
      ],
    }).compile();

    service = module.get<CharacterLoaderService>(CharacterLoaderService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it.each(['system', 'public_user', 'private_user'] as const)(
    'should load a published %s character',
    async (characterType) => {
      queryMock.mockResolvedValue({
        rows: [{ ...characterRow, character_type: characterType }],
      });

      const result = await service.loadPublishedCharacter(
        characterId,
        creatorId,
      );

      expect(result.characterType).toBe(characterType);
      expect(result.id).toBe(characterId);
      expect(result.profile).toEqual(profile);
      expect(validateMock).toHaveBeenCalledWith(profile);
    },
  );

  it('should not load a private character for another user', async () => {
    queryMock.mockResolvedValue({ rows: [] });

    await expect(
      service.loadPublishedCharacter(characterId, otherUserId),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(queryMock).toHaveBeenCalledWith(
      expect.stringContaining('c.creator_id = $2'),
      [characterId, otherUserId],
    );
  });

  it('should throw NotFoundException when character does not exist', async () => {
    queryMock.mockResolvedValue({ rows: [] });

    await expect(
      service.loadPublishedCharacter(characterId, creatorId),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('should reject a character with an invalid profile', async () => {
    validateMock.mockImplementation(() => {
      throw new InternalServerErrorException(
        'Character profile validation failed',
      );
    });

    await expect(
      service.loadPublishedCharacter(characterId, creatorId),
    ).rejects.toBeInstanceOf(InternalServerErrorException);
  });
});