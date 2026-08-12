import { SocketEvent, User, Channel, Message, CallState, UserStatus } from '../types';

type Listener = (event: SocketEvent) => void;

class RealtimeSocketClient {
  private ws: WebSocket | null = null;
  private listeners: Set<Listener> = new Set();
  private isConnected: boolean = false;
  private reconnectAttempts: number = 0;
  private activeUserId: string = 'user_alex';

  constructor() {
    this.connect();
  }

  public setUserId(userId: string) {
    this.activeUserId = userId;
    if (this.isConnected && this.ws) {
      this.send({ type: 'auth', userId });
    }
  }

  public connect() {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}`;

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.notifyStatusChange();
        // Authenticate immediately
        this.send({ type: 'auth', userId: this.activeUserId });
      };

      this.ws.onmessage = (event) => {
        try {
          const data: SocketEvent = JSON.parse(event.data);
          this.listeners.forEach((listener) => listener(data));
        } catch (e) {
          console.error('Failed to parse WebSocket message', e);
        }
      };

      this.ws.onclose = () => {
        this.isConnected = false;
        this.notifyStatusChange();
        this.scheduleReconnect();
      };

      this.ws.onerror = (err) => {
        console.error('WebSocket connection error:', err);
      };
    } catch (e) {
      console.error('Failed to instantiate WebSocket:', e);
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    const delay = Math.min(1000 * Math.pow(1.5, this.reconnectAttempts), 10000);
    this.reconnectAttempts++;
    setTimeout(() => {
      this.connect();
    }, delay);
  }

  public send(data: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getIsConnected(): boolean {
    return this.isConnected;
  }

  private notifyStatusChange() {
    // Triggers custom event if needed or subscribers handles state
  }

  // Helper Methods for Realtime Actions
  public sendMessage(channelId: string, content: string, attachments?: any[], replyToId?: string) {
    this.send({
      type: 'message:send',
      channelId,
      content,
      attachments,
      replyToId
    });
  }

  public toggleReaction(channelId: string, messageId: string, emoji: string) {
    this.send({
      type: 'message:reaction',
      channelId,
      messageId,
      emoji
    });
  }

  public editMessage(channelId: string, messageId: string, content: string) {
    this.send({
      type: 'message:edit',
      channelId,
      messageId,
      content
    });
  }

  public pinMessage(channelId: string, messageId: string) {
    this.send({
      type: 'message:pin',
      channelId,
      messageId
    });
  }

  public deleteMessage(channelId: string, messageId: string) {
    this.send({
      type: 'message:delete',
      channelId,
      messageId
    });
  }

  public startTyping(channelId: string) {
    this.send({ type: 'typing:start', channelId });
  }

  public stopTyping(channelId: string) {
    this.send({ type: 'typing:stop', channelId });
  }

  public updatePresence(status: UserStatus, statusMessage?: string, displayName?: string, avatar?: string, bio?: string) {
    this.send({
      type: 'presence:update',
      status,
      statusMessage,
      displayName,
      avatar,
      bio
    });
  }

  public createChannel(name: string, type: 'public' | 'private' | 'dm', description?: string, members?: string[]) {
    this.send({
      type: 'channel:create',
      name,
      type,
      description,
      members
    });
  }

  public startCall(channelId: string, callType: 'audio' | 'video') {
    this.send({ type: 'call:start', channelId, callType });
  }

  public joinCall() {
    this.send({ type: 'call:join' });
  }

  public endCall() {
    this.send({ type: 'call:end' });
  }
}

export const socketClient = new RealtimeSocketClient();
