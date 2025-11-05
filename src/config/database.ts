import { Pool, PoolConfig } from 'pg';
import Redis from 'ioredis';
import logger from '../utils/logger';

class DatabaseConnection {
  private static pgPool: Pool | null = null;
  private static redisClient: Redis | null = null;

  static async initializePostgreSQL(): Promise<void> {
    try {
      const poolConfig: PoolConfig = {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        database: process.env.DB_NAME || 'book_management',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      };

      this.pgPool = new Pool(poolConfig);

      const client = await this.pgPool.connect();
      await client.query('SELECT NOW()');
      client.release();

      logger.info('PostgreSQL 연결 성공');
    } catch (error: unknown) {
      logger.error('PostgreSQL 연결 실패:', error);
      throw error;
    }
  }

  static async initializeRedis(): Promise<void> {
    try {
      this.redisClient = new Redis({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
        password: process.env.REDIS_PASSWORD || undefined,
        retryStrategy: (times) => {
          const delay = Math.min(times * 50, 2000);
          return delay;
        },
        maxRetriesPerRequest: 3,
      });

      this.redisClient.on('connect', () => {
        logger.info('Redis 연결 성공');
      });

      this.redisClient.on('error', (error: Error) => {
        logger.error('Redis 연결 오류:', error);
      });

      await this.redisClient.ping();
    } catch (error: unknown) {
      logger.error('Redis 연결 실패:', error);
      throw error;
    }
  }

  static getPostgreSQLPool(): Pool {
    if (!this.pgPool) {
      throw new Error('PostgreSQL 연결이 초기화되지 않았습니다.');
    }
    return this.pgPool;
  }

  static getRedisClient(): Redis {
    if (!this.redisClient) {
      throw new Error('Redis 연결이 초기화되지 않았습니다.');
    }
    return this.redisClient;
  }

  static async closeAllConnections(): Promise<void> {
    try {
      if (this.pgPool) {
        await this.pgPool.end();
        logger.info('PostgreSQL 연결 종료');
      }

      if (this.redisClient) {
        await this.redisClient.quit();
        logger.info('Redis 연결 종료');
      }
    } catch (error: unknown) {
      logger.error('데이터베이스 연결 종료 중 오류:', error);
      throw error;
    }
  }
}

export default DatabaseConnection;

