import { Pool, PoolClient } from 'pg';
import DatabaseConnection from '../config/database';

// 데이터베이스 접근 계층 기본 클래스
export abstract class BaseRepository {
  protected pool: Pool;

  constructor() {
    this.pool = DatabaseConnection.getPostgreSQLPool();
  }

  protected async beginTransaction(): Promise<PoolClient> {
    const client = await this.pool.connect();
    await client.query('BEGIN');
    return client;
  }

  protected async commitTransaction(client: PoolClient): Promise<void> {
    await client.query('COMMIT');
    client.release();
  }

  protected async rollbackTransaction(client: PoolClient): Promise<void> {
    await client.query('ROLLBACK');
    client.release();
  }

  protected async query(text: string, params?: unknown[]) {
    return this.pool.query(text, params);
  }
}

