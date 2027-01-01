
import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, QueryResult, QueryResultRow } from 'pg';

function getPositiveInteger(
  config: ConfigService,
  key: string,
  defaultValue?: number,
): number {
  const rawValue = config.get<string>(key);

  if (rawValue === undefined && defaultValue !== undefined) {
    return defaultValue;
  }

  const value = Number(rawValue);

  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`Invalid configuration value: ${key}`);
  }

  return value;
}

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private readonly pool: Pool;

  constructor(private readonly config: ConfigService) {
    const host = this.config.getOrThrow<string>('DB_HOST');
    const user = this.config.getOrThrow<string>('DB_USERNAME');
    const password = this.config.getOrThrow<string>('DB_PASSWORD');
    const database = this.config.getOrThrow<string>('DB_DATABASE');

    if (!host.trim() || !user.trim() || !password || !database.trim()) {
      throw new Error('Database configuration contains empty values');
    }

    this.pool = new Pool({
      host,
      port: getPositiveInteger(this.config, 'DB_PORT', 5432),
      user,
      password,
      database,
      max: getPositiveInteger(this.config, 'DB_POOL_MAX', 10),
      connectionTimeoutMillis: 5000,
    });
  }

  async onModuleInit(): Promise<void> {
    await this.pool.query('SELECT 1');
    this.logger.log('PostgreSQL connection established');
  }

  async query<T extends QueryResultRow = QueryResultRow>(
    sql: string,
    values: any[] = [],
  ): Promise<QueryResult<T>> {
    return this.pool.query<T>(sql, values);
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
    this.logger.log('PostgreSQL connection pool closed');
  }
}
