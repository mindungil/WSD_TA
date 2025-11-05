import Redis from 'ioredis';
import DatabaseConnection from '../config/database';

export abstract class BaseService {
  protected redis: Redis;

  constructor() {
    this.redis = DatabaseConnection.getRedisClient();
  }

  protected async getCache(key: string): Promise<string | null> {
    return this.redis.get(key);
  }

  protected async setCache(
    key: string,
    value: string,
    ttl: number = 3600
  ): Promise<void> {
    await this.redis.setex(key, ttl, value);
  }

  protected async deleteCache(key: string): Promise<void> {
    await this.redis.del(key);
  }

  protected async deleteCachePattern(pattern: string): Promise<void> {
    const keys = await this.redis.keys(pattern);
    if (keys.length > 0) {
      await this.redis.del(...keys);
    }
  }
}

