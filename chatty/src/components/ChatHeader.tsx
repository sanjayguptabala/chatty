import React from 'react';
import {
  Hash,
  Phone,
  Video,
  Pin,
  Users,
  Search,
  Sidebar as SidebarIcon,
  Info,
  Lock,
  Volume2
} from 'lucide-react';
import { Channel, User, CallState } from '../types';
import { ThemeAccent, THEME_CONFIGS } from '../lib/theme';

interface ChatHeaderProps {
  channel: Channel | undefined;
  recipientUser: User | undefined;
  memberCount: number;
  currentCall: CallState | null;
  onStartCall: (type: 'audio' | 'video') => void;
  onToggleRightSidebar: () => void;
  showRightSidebar: boolean;
  onOpenSearch: () => void;
  currentTheme: ThemeAccent;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  channel,
  recipientUser,
  memberCount,
  currentCall,
  onStartCall,
  onToggleRightSidebar,
  showRightSidebar,
  onOpenSearch,
  currentTheme
}) => {
  const themeConfig = THEME_CONFIGS[currentTheme];

  if (!channel) {
    return (
      <header className="h-16 border-b border-slate-800 bg-slate-900/90 px-6 flex items-center text-slate-400">
        Select a channel to start chatting
      </header>
    );
  }

  const isDM = channel.type === 'dm';

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/95 backdrop-blur px-4 md:px-6 flex items-center justify-between z-10 select-none">
      {/* Title & Info */}
      <div className="flex items-center gap-3 min-w-0">
        {isDM && recipientUser ? (
          <div className="relative flex-shrink-0">
            <img
              src={recipientUser.avatar}
              alt={recipientUser.displayName}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-slate-800"
            />
            <span
              className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-slate-900 ${
                recipientUser.status === 'online'
                  ? 'bg-emerald-500'
                  : recipientUser.status === 'away'
                  ? 'bg-amber-500'
                  : recipientUser.status === 'busy'
                  ? 'bg-rose-500'
                  : 'bg-slate-500'
              }`}
            />
          </div>
        ) : (
          <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-300 flex-shrink-0">
            {channel.type === 'private' ? <Lock className="w-5 h-5 text-indigo-400" /> : <Hash className="w-5 h-5 text-slate-400" />}
          </div>
        )}

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-slate-100 text-base truncate">
              {isDM && recipientUser ? recipientUser.displayName : channel.name}
            </h2>
            {!isDM && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-full">
                <Users className="w-3 h-3" />
                {memberCount} members
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 truncate max-w-md">
            {isDM && recipientUser
              ? recipientUser.statusMessage || recipientUser.bio || `@${recipientUser.username}`
              : channel.description || 'Welcome to the channel!'}
          </p>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Active Call Badge / Join Button */}
        {currentCall && currentCall.channelId === channel.id && (
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold animate-pulse">
            <Volume2 className="w-3.5 h-3.5" />
            <span>Call Active</span>
          </div>
        )}

        {/* Start Call Buttons */}
        <button
          onClick={() => onStartCall('audio')}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          title="Start Audio Call"
        >
          <Phone className="w-4 h-4" />
        </button>

        <button
          onClick={() => onStartCall('video')}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          title="Start Video Call"
        >
          <Video className="w-4 h-4 text-emerald-400" />
        </button>

        <div className="h-4 w-px bg-slate-800 mx-1" />

        <button
          onClick={onOpenSearch}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          title="Search Messages"
        >
          <Search className="w-4 h-4" />
        </button>

        <button
          onClick={onToggleRightSidebar}
          className={`p-2 rounded-xl transition-colors ${
            showRightSidebar
              ? 'bg-slate-800 text-indigo-400'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
          title="Channel Details & Media"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
