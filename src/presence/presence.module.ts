import { Module, Global } from '@nestjs/common';
import { PresenceService } from './presence.service';
import { WatcherModule } from '../watcher/watcher.module';
import Redis from 'ioredis-mock';

@Global()
@Module({
  imports: [WatcherModule],
  providers: [
    PresenceService,
    {
      provide: 'REDIS_CLIENT',
      useFactory: () => {
        return new Redis();
      },
    },
  ],
  exports: [PresenceService, 'REDIS_CLIENT'],
})
export class PresenceModule {}
