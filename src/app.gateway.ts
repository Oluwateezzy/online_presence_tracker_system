import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PresenceService } from './presence/presence.service';
import { WatcherService } from './watcher/watcher.service';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class AppGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(AppGateway.name);

  constructor(
    private readonly presenceService: PresenceService,
    private readonly watcherService: WatcherService,
  ) {}

  async handleConnection(client: Socket) {
    const userId = client.handshake.query.userId as string;
    if (!userId) {
      client.disconnect();
      return;
    }

    this.logger.log(`Client connected: ${userId} (${client.id})`);
    
    // Initial heartbeat
    const wasOnline = await this.presenceService.isOnline(userId);
    await this.presenceService.updateHeartbeat(userId);

    if (!wasOnline) {
      this.logger.log(`User ${userId} is now ONLINE (Initial Ping)`);
      this.server.emit('user_online', { userId });

      // Notify anyone watching this user
      const watchers = await this.watcherService.getWatchers(userId);
      watchers.forEach((watcherId) => {
        this.logger.log(`Notifying watcher ${watcherId} about ${userId}`);
        this.server.emit(`notify:${watcherId}`, {
          event: 'TARGET_ONLINE',
          userId,
          timestamp: new Date().toISOString(),
        });
      });
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.handshake.query.userId as string;
    this.logger.log(`Client disconnected: ${userId}`);
    // Optional: emit user_offline if you want real-time departure
    if (userId) {
        this.server.emit('user_offline', { userId });
    }
  }

  @SubscribeMessage('heartbeat')
  async handleHeartbeat(client: Socket) {
    const userId = client.handshake.query.userId as string;
    if (userId) {
      const wasOnline = await this.presenceService.isOnline(userId);
      await this.presenceService.updateHeartbeat(userId);

      if (!wasOnline) {
        this.server.emit('user_online', { userId });
      }
    }
  }

  @SubscribeMessage('watch')
  async handleWatch(client: Socket, payload: { targetId: string }) {
    const userId = client.handshake.query.userId as string;
    if (userId && payload.targetId) {
      await this.watcherService.addWatcher(payload.targetId, userId);
      this.logger.log(`User ${userId} is now watching ${payload.targetId}`);
      client.emit('watch_success', { targetId: payload.targetId });
    }
  }

  @SubscribeMessage('unwatch')
  async handleUnwatch(client: Socket, payload: { targetId: string }) {
    const userId = client.handshake.query.userId as string;
    if (userId && payload.targetId) {
      await this.watcherService.removeWatcher(payload.targetId, userId);
      this.logger.log(`User ${userId} stopped watching ${payload.targetId}`);
    }
  }
}
