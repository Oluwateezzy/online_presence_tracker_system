import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PresenceModule } from './presence/presence.module';
import { WatcherModule } from './watcher/watcher.module';
import { AppGateway } from './app.gateway';

@Module({
  imports: [
    PresenceModule,
    WatcherModule,
  ],
  controllers: [AppController],
  providers: [AppService, AppGateway],
})
export class AppModule {}
