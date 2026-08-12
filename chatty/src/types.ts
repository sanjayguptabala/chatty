export type UserStatus = 'online' | 'offline' | 'away' | 'busy';

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  status: UserStatus;
  statusMessage?: string;
  bio?: string;
  role?: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'file';
  url: string;
  size?: string;
}

export interface Reaction {
  emoji: string;
  count: number;
  users: string[]; // userIds
}

export interface Message {
  id: string;
  channelId: string;
  senderId: string;
  content: string;
  timestamp: string;
  attachments?: Attachment[];
  reactions?: Reaction[];
  replyToId?: string;
  isEdited?: boolean;
  isPinned?: boolean;
}

export interface Channel {
  id: string;
  name: string;
  type: 'public' | 'private' | 'dm';
  description?: string;
  members: string[]; // userIds
  unreadCount?: number;
  lastMessage?: string;
  lastMessageTime?: string;
  recipientId?: string; // For DM channels
}

export interface TypingStatus {
  channelId: string;
  userId: string;
  displayName: string;
  isTyping: boolean;
}

export interface CallState {
  active: boolean;
  type: 'audio' | 'video';
  channelId: string;
  initiatorId: string;
  participants: string[];
  isMuted: boolean;
  isCameraOff: boolean;
  startTime?: number;
}

export type SocketEvent =
  | { type: 'auth:success'; user: User }
  | { type: 'presence:update'; userId: string; status: UserStatus; statusMessage?: string }
  | { type: 'message:new'; message: Message }
  | { type: 'message:update'; message: Message }
  | { type: 'message:delete'; messageId: string; channelId: string }
  | { type: 'message:reaction'; messageId: string; channelId: string; reactions: Reaction[] }
  | { type: 'typing:update'; channelId: string; typingUsers: { userId: string; displayName: string }[] }
  | { type: 'channel:new'; channel: Channel }
  | { type: 'call:state'; call: CallState | null }
  | { type: 'users:list'; users: User[] }
  | { type: 'channels:list'; channels: Channel[] };
