import { Injectable, Inject } from '@nestjs/common';
import { Redis } from 'ioredis';

@Injectable()
export class PresenceService {
  private readonly PRESENCE_PREFIX = 'presence:';
  private readonly ONLINE_EXPIRE_SECONDS = 30; // 30s TTL

  constructor(@Inject('REDIS_CLIENT') private readonly redis: Redis) {}

  async updateHeartbeat(userId: string): Promise<void> {
    const key = `${this.PRESENCE_PREFIX}${userId}`;
    await this.redis.set(key, 'online', 'EX', this.ONLINE_EXPIRE_SECONDS);
  }

  async isOnline(userId: string): Promise<boolean> {
    const key = `${this.PRESENCE_PREFIX}${userId}`;
    const result = await this.redis.exists(key);
    return result === 1;
  }
}
