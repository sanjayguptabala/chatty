import express from 'express';
import { createServer } from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import { User, Message, Channel, CallState, Reaction } from './src/types.js';

const PORT = 3000;

// Initial Seed Data
const seedUsers: User[] = [
  {
    id: 'user_alex',
    username: 'alex_r',
    displayName: 'Alex Rivera',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    status: 'online',
    statusMessage: 'Building real-time features 🚀',
    bio: 'Full Stack Engineer & Tech Lead @ Chatty',
    role: 'Admin'
  },
  {
    id: 'user_sarah',
    username: 'sarah_c',
    displayName: 'Sarah Chen',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    status: 'online',
    statusMessage: 'Designing UI/UX components 🎨',
    bio: 'Product Designer loving sleek interfaces',
    role: 'Member'
  },
  {
    id: 'user_marcus',
    username: 'marcus_v',
    displayName: 'Marcus Vance',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'away',
    statusMessage: 'In a deep work session 🎧',
    bio: 'Backend Infrastructure Specialist',
    role: 'Member'
  },
  {
    id: 'user_elena',
    username: 'elena_r',
    displayName: 'Elena Rostova',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    status: 'online',
    statusMessage: 'Testing WebSockets & REST APIs ⚡',
    bio: 'QA Engineer & Automation Lead',
    role: 'Member'
  },
  {
    id: 'user_sam',
    username: 'sam_w',
    displayName: 'Sam Wilson',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    status: 'offline',
    statusMessage: 'AFK / Back tomorrow',
    bio: 'DevOps Engineer',
    role: 'Member'
  }
];

const seedChannels: Channel[] = [
  {
    id: 'chan_general',
    name: 'general',
    type: 'public',
    description: 'General workspace updates, announcements, and team banter.',
    members: ['user_alex', 'user_sarah', 'user_marcus', 'user_elena', 'user_sam'],
    unreadCount: 0,
    lastMessage: 'Welcome to Chatty! Feel free to drop a message or start a video call.',
    lastMessageTime: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'chan_dev_team',
    name: 'dev-team',
    type: 'public',
    description: 'Frontend, Express server, and WebSocket architecture discussions.',
    members: ['user_alex', 'user_sarah', 'user_marcus', 'user_elena'],
    unreadCount: 2,
    lastMessage: 'The new WebSocket event handling is blazingly fast!',
    lastMessageTime: new Date(Date.now() - 1800000).toISOString()
  },
  {
    id: 'chan_design',
    name: 'design-system',
    type: 'public',
    description: 'Tailwind CSS UI tokens, themes, and component interactions.',
    members: ['user_sarah', 'user_alex'],
    unreadCount: 0,
    lastMessage: 'Added dynamic dark & light themes with sleek border radii.',
    lastMessageTime: new Date(Date.now() - 7200000).toISOString()
  },
  {
    id: 'dm_sarah',
    name: 'Sarah Chen',
    type: 'dm',
    members: ['user_alex', 'user_sarah'],
    recipientId: 'user_sarah',
    unreadCount: 1,
    lastMessage: 'Hey Alex! Did you get a chance to review the new chat mockup?',
    lastMessageTime: new Date(Date.now() - 600000).toISOString()
  },
  {
    id: 'dm_marcus',
    name: 'Marcus Vance',
    type: 'dm',
    members: ['user_alex', 'user_marcus'],
    recipientId: 'user_marcus',
    unreadCount: 0,
    lastMessage: 'Server REST APIs and WebSockets are up and running on port 3000.',
    lastMessageTime: new Date(Date.now() - 86400000).toISOString()
  }
];

const seedMessages: Record<string, Message[]> = {
  chan_general: [
    {
      id: 'msg_g1',
      channelId: 'chan_general',
      senderId: 'user_alex',
      content: '👋 Welcome everyone to **Chatty**! Built with React, Node.js, Express, Tailwind CSS, and WebSockets.',
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      isPinned: true,
      reactions: [
        { emoji: '🚀', count: 3, users: ['user_sarah', 'user_marcus', 'user_alex'] },
        { emoji: '❤️', count: 2, users: ['user_sarah', 'user_elena'] }
      ]
    },
    {
      id: 'msg_g2',
      channelId: 'chan_general',
      senderId: 'user_sarah',
      content: 'The user interface is super slick! Loved the real-time presence indicators and customizable chat themes. ✨',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      reactions: [
        { emoji: '🔥', count: 2, users: ['user_alex', 'user_marcus'] }
      ]
    },
    {
      id: 'msg_g3',
      channelId: 'chan_general',
      senderId: 'user_marcus',
      content: 'Here is a quick code preview of our WebSocket server event payload format:\n```typescript\ninterface SocketEvent {\n  type: "message:new" | "presence:update";\n  payload: Record<string, any>;\n}\n```',
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      reactions: [
        { emoji: '👍', count: 3, users: ['user_alex', 'user_sarah', 'user_elena'] }
      ]
    }
  ],
  chan_dev_team: [
    {
      id: 'msg_d1',
      channelId: 'chan_dev_team',
      senderId: 'user_marcus',
      content: 'All Node.js Express endpoints and WebSockets are unified on port 3000.',
      timestamp: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 'msg_d2',
      channelId: 'chan_dev_team',
      senderId: 'user_elena',
      content: 'The new WebSocket event handling is blazingly fast!',
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      reactions: [{ emoji: '⚡', count: 2, users: ['user_alex', 'user_marcus'] }]
    }
  ],
  chan_design: [
    {
      id: 'msg_ds1',
      channelId: 'chan_design',
      senderId: 'user_sarah',
      content: 'Added dynamic dark & light themes with sleek border radii.',
      timestamp: new Date(Date.now() - 7200000).toISOString()
    }
  ],
  dm_sarah: [
    {
      id: 'msg_dm_s1',
      channelId: 'dm_sarah',
      senderId: 'user_sarah',
      content: 'Hey Alex! Did you get a chance to review the new chat mockup?',
      timestamp: new Date(Date.now() - 600000).toISOString(),
      attachments: [
        {
          id: 'att_1',
          name: 'Chatty_Dashboard_V2.png',
          type: 'image',
          url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
          size: '2.4 MB'
        }
      ]
    }
  ],
  dm_marcus: [
    {
      id: 'msg_dm_m1',
      channelId: 'dm_marcus',
      senderId: 'user_marcus',
      content: 'Server REST APIs and WebSockets are up and running on port 3000.',
      timestamp: new Date(Date.now() - 86400000).toISOString()
    }
  ]
};

// Application State Store
const usersMap = new Map<string, User>(seedUsers.map((u) => [u.id, u]));
const channelsMap = new Map<string, Channel>(seedChannels.map((c) => [c.id, c]));
const messagesMap = new Map<string, Message[]>(Object.entries(seedMessages));
const typingMap = new Map<string, Set<string>>(); // channelId -> Set<userId>
let currentCall: CallState | null = null;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  const server = createServer(app);
  const wss = new WebSocketServer({ server });

  // Connected Sockets Tracking
  const socketUserMap = new Map<WebSocket, string>(); // socket -> userId

  function broadcast(data: any, excludeSocket?: WebSocket) {
    const payload = JSON.stringify(data);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN && client !== excludeSocket) {
        client.send(payload);
      }
    });
  }

  // REST APIs
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', app: 'Chatty Realtime Server' });
  });

  app.get('/api/users', (_req, res) => {
    res.json(Array.from(usersMap.values()));
  });

  app.get('/api/channels', (_req, res) => {
    res.json(Array.from(channelsMap.values()));
  });

  app.get('/api/channels/:id/messages', (req, res) => {
    const channelId = req.params.id;
    const msgs = messagesMap.get(channelId) || [];
    res.json(msgs);
  });

  app.post('/api/upload', (req, res) => {
    const { name, type, dataUrl, size } = req.body;
    if (!dataUrl) {
      return res.status(400).json({ error: 'Missing dataUrl' });
    }
    const attachment = {
      id: 'att_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      name: name || 'Attachment',
      type: type || 'image',
      url: dataUrl,
      size: size || '1.2 MB'
    };
    res.json(attachment);
  });

  // WebSocket Connection Handler
  wss.on('connection', (ws) => {
    // Send initial state on connect
    ws.send(JSON.stringify({ type: 'users:list', users: Array.from(usersMap.values()) }));
    ws.send(JSON.stringify({ type: 'channels:list', channels: Array.from(channelsMap.values()) }));
    if (currentCall) {
      ws.send(JSON.stringify({ type: 'call:state', call: currentCall }));
    }

    ws.on('message', (data) => {
      try {
        const event = JSON.parse(data.toString());
        const senderUserId = socketUserMap.get(ws);

        switch (event.type) {
          case 'auth': {
            const { userId } = event;
            if (userId && usersMap.has(userId)) {
              socketUserMap.set(ws, userId);
              const user = usersMap.get(userId)!;
              user.status = 'online';
              usersMap.set(userId, user);

              ws.send(JSON.stringify({ type: 'auth:success', user }));
              broadcast({ type: 'presence:update', userId, status: 'online', statusMessage: user.statusMessage });
              broadcast({ type: 'users:list', users: Array.from(usersMap.values()) });
            }
            break;
          }

          case 'presence:update': {
            if (!senderUserId) break;
            const user = usersMap.get(senderUserId);
            if (user) {
              user.status = event.status || user.status;
              user.statusMessage = event.statusMessage !== undefined ? event.statusMessage : user.statusMessage;
              if (event.displayName) user.displayName = event.displayName;
              if (event.avatar) user.avatar = event.avatar;
              if (event.bio) user.bio = event.bio;

              usersMap.set(senderUserId, user);
              broadcast({ type: 'presence:update', userId: senderUserId, status: user.status, statusMessage: user.statusMessage });
              broadcast({ type: 'users:list', users: Array.from(usersMap.values()) });
            }
            break;
          }

          case 'message:send': {
            const { channelId, content, attachments, replyToId } = event;
            if (!channelId || (!content?.trim() && (!attachments || attachments.length === 0))) break;
            if (!senderUserId) break;

            const newMessage: Message = {
              id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
              channelId,
              senderId: senderUserId,
              content: content || '',
              timestamp: new Date().toISOString(),
              attachments: attachments || [],
              replyToId,
              reactions: []
            };

            const msgs = messagesMap.get(channelId) || [];
            msgs.push(newMessage);
            messagesMap.set(channelId, msgs);

            // Update channel lastMessage
            const chan = channelsMap.get(channelId);
            if (chan) {
              chan.lastMessage = content || (attachments?.length ? 'Shared an attachment' : '');
              chan.lastMessageTime = newMessage.timestamp;
              channelsMap.set(channelId, chan);
              broadcast({ type: 'channels:list', channels: Array.from(channelsMap.values()) });
            }

            broadcast({ type: 'message:new', message: newMessage });
            break;
          }

          case 'message:reaction': {
            const { channelId, messageId, emoji } = event;
            if (!channelId || !messageId || !emoji || !senderUserId) break;

            const msgs = messagesMap.get(channelId) || [];
            const msg = msgs.find((m) => m.id === messageId);
            if (msg) {
              if (!msg.reactions) msg.reactions = [];
              let reaction = msg.reactions.find((r) => r.emoji === emoji);

              if (!reaction) {
                reaction = { emoji, count: 1, users: [senderUserId] };
                msg.reactions.push(reaction);
              } else {
                const userIndex = reaction.users.indexOf(senderUserId);
                if (userIndex > -1) {
                  reaction.users.splice(userIndex, 1);
                  reaction.count -= 1;
                } else {
                  reaction.users.push(senderUserId);
                  reaction.count += 1;
                }
              }

              msg.reactions = msg.reactions.filter((r) => r.count > 0);
              broadcast({ type: 'message:reaction', messageId, channelId, reactions: msg.reactions });
            }
            break;
          }

          case 'message:edit': {
            const { channelId, messageId, content } = event;
            if (!channelId || !messageId || !content || !senderUserId) break;

            const msgs = messagesMap.get(channelId) || [];
            const msg = msgs.find((m) => m.id === messageId);
            if (msg && msg.senderId === senderUserId) {
              msg.content = content;
              msg.isEdited = true;
              broadcast({ type: 'message:update', message: msg });
            }
            break;
          }

          case 'message:pin': {
            const { channelId, messageId } = event;
            if (!channelId || !messageId) break;

            const msgs = messagesMap.get(channelId) || [];
            const msg = msgs.find((m) => m.id === messageId);
            if (msg) {
              msg.isPinned = !msg.isPinned;
              broadcast({ type: 'message:update', message: msg });
            }
            break;
          }

          case 'message:delete': {
            const { channelId, messageId } = event;
            if (!channelId || !messageId || !senderUserId) break;

            const msgs = messagesMap.get(channelId) || [];
            const index = msgs.findIndex((m) => m.id === messageId);
            if (index > -1 && (msgs[index].senderId === senderUserId || senderUserId === 'user_alex')) {
              msgs.splice(index, 1);
              messagesMap.set(channelId, msgs);
              broadcast({ type: 'message:delete', messageId, channelId });
            }
            break;
          }

          case 'typing:start': {
            const { channelId } = event;
            if (!channelId || !senderUserId) break;

            let set = typingMap.get(channelId);
            if (!set) {
              set = new Set();
              typingMap.set(channelId, set);
            }
            set.add(senderUserId);

            const typingUsers = Array.from(set).map((uid) => ({
              userId: uid,
              displayName: usersMap.get(uid)?.displayName || 'Someone'
            }));

            broadcast({ type: 'typing:update', channelId, typingUsers });
            break;
          }

          case 'typing:stop': {
            const { channelId } = event;
            if (!channelId || !senderUserId) break;

            const set = typingMap.get(channelId);
            if (set) {
              set.delete(senderUserId);
              const typingUsers = Array.from(set).map((uid) => ({
                userId: uid,
                displayName: usersMap.get(uid)?.displayName || 'Someone'
              }));
              broadcast({ type: 'typing:update', channelId, typingUsers });
            }
            break;
          }

          case 'channel:create': {
            const { name, type, description, members } = event;
            if (!name) break;

            const newChan: Channel = {
              id: (type === 'dm' ? 'dm_' : 'chan_') + Date.now(),
              name,
              type: type || 'public',
              description,
              members: members || [senderUserId || 'user_alex'],
              unreadCount: 0,
              lastMessage: 'Channel created',
              lastMessageTime: new Date().toISOString()
            };

            channelsMap.set(newChan.id, newChan);
            messagesMap.set(newChan.id, []);
            broadcast({ type: 'channel:new', channel: newChan });
            broadcast({ type: 'channels:list', channels: Array.from(channelsMap.values()) });
            break;
          }

          case 'call:start': {
            const { channelId, callType } = event;
            if (!channelId || !senderUserId) break;

            currentCall = {
              active: true,
              type: callType || 'video',
              channelId,
              initiatorId: senderUserId,
              participants: [senderUserId],
              isMuted: false,
              isCameraOff: false,
              startTime: Date.now()
            };

            broadcast({ type: 'call:state', call: currentCall });
            break;
          }

          case 'call:join': {
            if (currentCall && senderUserId && !currentCall.participants.includes(senderUserId)) {
              currentCall.participants.push(senderUserId);
              broadcast({ type: 'call:state', call: currentCall });
            }
            break;
          }

          case 'call:end': {
            currentCall = null;
            broadcast({ type: 'call:state', call: null });
            break;
          }

          default:
            break;
        }
      } catch (err) {
        console.error('WebSocket Error processing message:', err);
      }
    });

    ws.on('close', () => {
      const uid = socketUserMap.get(ws);
      if (uid) {
        socketUserMap.delete(ws);
        // Check if user has other open tabs
        const hasOtherSockets = Array.from(socketUserMap.values()).includes(uid);
        if (!hasOtherSockets) {
          const user = usersMap.get(uid);
          if (user) {
            user.status = 'offline';
            usersMap.set(uid, user);
            broadcast({ type: 'presence:update', userId: uid, status: 'offline' });
            broadcast({ type: 'users:list', users: Array.from(usersMap.values()) });
          }
        }
      }
    });
  });

  // Serve static assets or Vite middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Chatty Full-Stack server running on http://localhost:${PORT}`);
  });
}

startServer();
