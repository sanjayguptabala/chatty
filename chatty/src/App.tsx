import React, { useState, useEffect, useMemo } from 'react';
import { User, Channel, Message, CallState, TypingStatus, UserStatus, Attachment } from './types';
import { socketClient } from './lib/socket';
import { ThemeAccent, THEME_CONFIGS } from './lib/theme';
import { Sidebar } from './components/Sidebar';
import { ChatHeader } from './components/ChatHeader';
import { MessageList } from './components/MessageList';
import { MessageInput } from './components/MessageInput';
import { RightSidebar } from './components/RightSidebar';
import { CallModal } from './components/CallModal';
import { CreateChannelModal } from './components/CreateChannelModal';
import { UserProfileModal } from './components/UserProfileModal';
import { SearchModal } from './components/SearchModal';

export default function App() {
  const [currentTheme, setCurrentTheme] = useState<ThemeAccent>('indigo');
  const [currentUser, setCurrentUser] = useState<User>({
    id: 'user_alex',
    username: 'alex_r',
    displayName: 'Alex Rivera',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    status: 'online',
    statusMessage: 'Building real-time features 🚀',
    bio: 'Full Stack Engineer & Tech Lead @ Chatty'
  });

  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [activeChannelId, setActiveChannelId] = useState<string>('chan_general');
  const [messagesMap, setMessagesMap] = useState<Map<string, Message[]>>(new Map());
  const [typingUsersMap, setTypingUsersMap] = useState<Map<string, { userId: string; displayName: string }[]>>(new Map());
  const [currentCall, setCurrentCall] = useState<CallState | null>(null);
  const [isSocketConnected, setIsSocketConnected] = useState<boolean>(false);

  // UI Modals & Drawers
  const [replyToMessage, setReplyToMessage] = useState<Message | null>(null);
  const [showRightSidebar, setShowRightSidebar] = useState<boolean>(false);
  const [showCreateChannelModal, setShowCreateChannelModal] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [showSearchModal, setShowSearchModal] = useState<boolean>(false);

  // Users Map for quick lookup
  const usersMap = useMemo(() => {
    const map = new Map<string, User>();
    allUsers.forEach((u) => map.set(u.id, u));
    return map;
  }, [allUsers]);

  // Initial Data Fetch via REST & WebSocket Setup
  useEffect(() => {
    // Fetch Initial State via REST
    fetch('/api/users')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setAllUsers(data);
      })
      .catch(() => {});

    fetch('/api/channels')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setChannels(data);
      })
      .catch(() => {});

    // Subscribe to Realtime WebSocket Events
    const unsubscribe = socketClient.subscribe((event) => {
      setIsSocketConnected(socketClient.getIsConnected());

      switch (event.type) {
        case 'users:list':
          setAllUsers(event.users);
          break;

        case 'channels:list':
          setChannels(event.channels);
          break;

        case 'auth:success':
          setCurrentUser(event.user);
          break;

        case 'presence:update':
          setAllUsers((prev) =>
            prev.map((u) =>
              u.id === event.userId
                ? {
                    ...u,
                    status: event.status,
                    statusMessage: event.statusMessage !== undefined ? event.statusMessage : u.statusMessage
                  }
                : u
            )
          );
          break;

        case 'message:new':
          setMessagesMap((prevMap) => {
            const newMap = new Map(prevMap);
            const list = newMap.get(event.message.channelId) || [];
            if (!list.some((m) => m.id === event.message.id)) {
              newMap.set(event.message.channelId, [...list, event.message]);
            }
            return newMap;
          });
          break;

        case 'message:update':
          setMessagesMap((prevMap) => {
            const newMap = new Map(prevMap);
            const list = newMap.get(event.message.channelId) || [];
            newMap.set(
              event.message.channelId,
              list.map((m) => (m.id === event.message.id ? event.message : m))
            );
            return newMap;
          });
          break;

        case 'message:delete':
          setMessagesMap((prevMap) => {
            const newMap = new Map(prevMap);
            const list = newMap.get(event.channelId) || [];
            newMap.set(
              event.channelId,
              list.filter((m) => m.id !== event.messageId)
            );
            return newMap;
          });
          break;

        case 'message:reaction':
          setMessagesMap((prevMap) => {
            const newMap = new Map(prevMap);
            const list = newMap.get(event.channelId) || [];
            newMap.set(
              event.channelId,
              list.map((m) =>
                m.id === event.messageId ? { ...m, reactions: event.reactions } : m
              )
            );
            return newMap;
          });
          break;

        case 'typing:update':
          setTypingUsersMap((prev) => {
            const newMap = new Map(prev);
            newMap.set(event.channelId, event.typingUsers);
            return newMap;
          });
          break;

        case 'channel:new':
          setChannels((prev) => {
            if (prev.some((c) => c.id === event.channel.id)) return prev;
            return [...prev, event.channel];
          });
          break;

        case 'call:state':
          setCurrentCall(event.call);
          break;

        default:
          break;
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Fetch Messages when Active Channel Changes
  useEffect(() => {
    if (!activeChannelId) return;

    if (!messagesMap.has(activeChannelId)) {
      fetch(`/api/channels/${activeChannelId}/messages`)
        .then((r) => r.json())
        .then((msgs) => {
          if (Array.isArray(msgs)) {
            setMessagesMap((prev) => new Map(prev).set(activeChannelId, msgs));
          }
        })
        .catch(() => {});
    }
  }, [activeChannelId]);

  // Current Active Channel Details
  const activeChannel = channels.find((c) => c.id === activeChannelId);

  // Recipient User for DMs
  const recipientUser = useMemo(() => {
    if (!activeChannel || activeChannel.type !== 'dm') return undefined;
    const recipientId =
      activeChannel.recipientId || activeChannel.members.find((m) => m !== currentUser.id);
    return usersMap.get(recipientId || '');
  }, [activeChannel, currentUser.id, usersMap]);

  // Active Channel Messages & Members
  const activeMessages = messagesMap.get(activeChannelId) || [];
  const activeMembers = useMemo(() => {
    if (!activeChannel) return [];
    return activeChannel.members
      .map((uid) => usersMap.get(uid))
      .filter((u): u is User => u !== undefined);
  }, [activeChannel, usersMap]);

  const activeTypingUsers = (typingUsersMap.get(activeChannelId) || []).filter(
    (u) => u.userId !== currentUser.id
  );

  // Actions
  const handleSwitchUser = (newUser: User) => {
    setCurrentUser(newUser);
    socketClient.setUserId(newUser.id);
  };

  const handleSelectChannel = (channelId: string) => {
    setActiveChannelId(channelId);
    setReplyToMessage(null);
  };

  const handleSelectUserForDM = (recipient: User) => {
    // Check if DM channel already exists
    let dm = channels.find(
      (c) => c.type === 'dm' && (c.recipientId === recipient.id || c.members.includes(recipient.id))
    );

    if (dm) {
      setActiveChannelId(dm.id);
    } else {
      // Request create DM channel
      socketClient.createChannel(recipient.displayName, 'dm', undefined, [currentUser.id, recipient.id]);
    }
    setReplyToMessage(null);
  };

  const handleSendMessage = (content: string, attachments?: Attachment[], replyToId?: string) => {
    if (!activeChannelId) return;
    socketClient.sendMessage(activeChannelId, content, attachments, replyToId);
  };

  const handleToggleReaction = (messageId: string, emoji: string) => {
    if (!activeChannelId) return;
    socketClient.toggleReaction(activeChannelId, messageId, emoji);
  };

  const handleEditMessage = (messageId: string, content: string) => {
    if (!activeChannelId) return;
    socketClient.editMessage(activeChannelId, messageId, content);
  };

  const handlePinMessage = (messageId: string) => {
    if (!activeChannelId) return;
    socketClient.pinMessage(activeChannelId, messageId);
  };

  const handleDeleteMessage = (messageId: string) => {
    if (!activeChannelId) return;
    socketClient.deleteMessage(activeChannelId, messageId);
  };

  const handleStartTyping = () => {
    if (activeChannelId) socketClient.startTyping(activeChannelId);
  };

  const handleStopTyping = () => {
    if (activeChannelId) socketClient.stopTyping(activeChannelId);
  };

  const handleSaveProfile = (
    status: UserStatus,
    statusMessage?: string,
    displayName?: string,
    avatar?: string,
    bio?: string
  ) => {
    socketClient.updatePresence(status, statusMessage, displayName, avatar, bio);
    setCurrentUser((prev) => ({
      ...prev,
      status,
      statusMessage: statusMessage !== undefined ? statusMessage : prev.statusMessage,
      displayName: displayName || prev.displayName,
      avatar: avatar || prev.avatar,
      bio: bio || prev.bio
    }));
  };

  const handleCreateChannel = (name: string, type: 'public' | 'private', description?: string) => {
    socketClient.createChannel(name, type, description);
  };

  const handleStartCall = (callType: 'audio' | 'video') => {
    if (activeChannelId) {
      socketClient.startCall(activeChannelId, callType);
    }
  };

  // Flatten all messages for global search
  const allMessagesList = useMemo(() => {
    const list: Message[] = [];
    messagesMap.forEach((msgs) => list.push(...msgs));
    return list;
  }, [messagesMap]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 font-sans antialiased text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar
        currentUser={currentUser}
        allUsers={allUsers}
        channels={channels}
        activeChannelId={activeChannelId}
        onSelectChannel={handleSelectChannel}
        onOpenCreateChannel={() => setShowCreateChannelModal(true)}
        onOpenProfileModal={() => setShowProfileModal(true)}
        onSelectUserForDM={handleSelectUserForDM}
        isSocketConnected={isSocketConnected}
        currentTheme={currentTheme}
        onChangeTheme={setCurrentTheme}
        onSwitchUser={handleSwitchUser}
      />

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col h-full min-w-0 bg-slate-900/40 relative">
        {/* Chat Header */}
        <ChatHeader
          channel={activeChannel}
          recipientUser={recipientUser}
          memberCount={activeMembers.length}
          currentCall={currentCall}
          onStartCall={handleStartCall}
          onToggleRightSidebar={() => setShowRightSidebar(!showRightSidebar)}
          showRightSidebar={showRightSidebar}
          onOpenSearch={() => setShowSearchModal(true)}
          currentTheme={currentTheme}
        />

        {/* Message Stream */}
        <MessageList
          messages={activeMessages}
          usersMap={usersMap}
          currentUser={currentUser}
          typingUsers={activeTypingUsers}
          onToggleReaction={handleToggleReaction}
          onReplyToMessage={setReplyToMessage}
          onEditMessage={handleEditMessage}
          onPinMessage={handlePinMessage}
          onDeleteMessage={handleDeleteMessage}
          currentTheme={currentTheme}
        />

        {/* Message Input Box */}
        <MessageInput
          onSendMessage={handleSendMessage}
          replyToMessage={replyToMessage}
          onCancelReply={() => setReplyToMessage(null)}
          onStartTyping={handleStartTyping}
          onStopTyping={handleStopTyping}
          currentTheme={currentTheme}
        />
      </main>

      {/* Right Drawer (Details, Members & Shared Media) */}
      {showRightSidebar && activeChannel && (
        <RightSidebar
          channel={activeChannel}
          members={activeMembers}
          messages={activeMessages}
          onClose={() => setShowRightSidebar(false)}
          onUnpinMessage={handlePinMessage}
        />
      )}

      {/* Interactive Call Overlay Modal */}
      {currentCall && (
        <CallModal
          call={currentCall}
          usersMap={usersMap}
          currentUser={currentUser}
          onEndCall={() => socketClient.endCall()}
        />
      )}

      {/* Create Channel Modal */}
      {showCreateChannelModal && (
        <CreateChannelModal
          onClose={() => setShowCreateChannelModal(false)}
          onCreateChannel={handleCreateChannel}
          currentTheme={currentTheme}
        />
      )}

      {/* Edit Profile Modal */}
      {showProfileModal && (
        <UserProfileModal
          currentUser={currentUser}
          onClose={() => setShowProfileModal(false)}
          onSaveProfile={handleSaveProfile}
          currentTheme={currentTheme}
        />
      )}

      {/* Global Search Modal */}
      {showSearchModal && (
        <SearchModal
          allMessages={allMessagesList}
          channels={channels}
          usersMap={usersMap}
          onClose={() => setShowSearchModal(false)}
          onSelectChannel={handleSelectChannel}
        />
      )}
    </div>
  );
}
