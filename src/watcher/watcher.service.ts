import { Injectable, Inject } from '@nestjs/common';
import { Redis } from 'ioredis';

@Injectable()
export class WatcherService {
  private readonly WATCHER_PREFIX = 'watcher:';

  constructor(@Inject('REDIS_CLIENT') private readonly redis: Redis) {}

  async addWatcher(targetId: string, watcherId: string): Promise<void> {
    const key = `${this.WATCHER_PREFIX}${targetId}`;
    await this.redis.sadd(key, watcherId);
  }

  async removeWatcher(targetId: string, watcherId: string): Promise<void> {
    const key = `${this.WATCHER_PREFIX}${targetId}`;
    await this.redis.srem(key, watcherId);
  }

  async getWatchers(targetId: string): Promise<string[]> {
    const key = `${this.WATCHER_PREFIX}${targetId}`;
    return this.redis.smembers(key);
  }
}
