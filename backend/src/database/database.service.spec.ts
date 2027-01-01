
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from './database.service.js';

describe('DatabaseService', () => {
  let service: DatabaseService;
  let moduleRef: TestingModule;

  const configValues: Record<string, string> = {
    DB_HOST: '127.0.0.1',
    DB_PORT: '5432',
    DB_USERNAME: 'test',
    DB_PASSWORD: 'test',
    DB_DATABASE: 'test',
    DB_POOL_MAX: '5',
  };

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      providers: [
        DatabaseService,
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) => configValues[key],
            getOrThrow: (key: string) => {
              const value = configValues[key];

              if (value === undefined) {
                throw new Error(`Missing configuration: ${key}`);
              }

              return value;
            },
          },
        },
      ],
    }).compile();

    service = moduleRef.get<DatabaseService>(DatabaseService);
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
