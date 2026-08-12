import React, { useState } from 'react';
import {
  Hash,
  Lock,
  Plus,
  MessageSquare,
  Search,
  Settings,
  Circle,
  Radio,
  User as UserIcon,
  Palette,
  ChevronDown,
  Volume2
} from 'lucide-react';
import { User, Channel, UserStatus } from '../types';
import { ThemeAccent, THEME_CONFIGS } from '../lib/theme';

interface SidebarProps {
  currentUser: User;
  allUsers: User[];
  channels: Channel[];
  activeChannelId: string;
  onSelectChannel: (channelId: string) => void;
  onOpenCreateChannel: () => void;
  onOpenProfileModal: () => void;
  onSelectUserForDM: (user: User) => void;
  isSocketConnected: boolean;
  currentTheme: ThemeAccent;
  onChangeTheme: (theme: ThemeAccent) => void;
  onSwitchUser: (user: User) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentUser,
  allUsers,
  channels,
  activeChannelId,
  onSelectChannel,
  onOpenCreateChannel,
  onOpenProfileModal,
  onSelectUserForDM,
  isSocketConnected,
  currentTheme,
  onChangeTheme,
  onSwitchUser
}) => {
  const [filter, setFilter] = useState('');
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);

  const themeConfig = THEME_CONFIGS[currentTheme];

  // Separate channels and DMs
  const publicChannels = channels.filter(
    (c) => c.type !== 'dm' && c.name.toLowerCase().includes(filter.toLowerCase())
  );

  const dmChannels = channels.filter(
    (c) => c.type === 'dm' && c.name.toLowerCase().includes(filter.toLowerCase())
  );

  const statusColors: Record<UserStatus, string> = {
    online: 'bg-emerald-500',
    away: 'bg-amber-500',
    busy: 'bg-rose-500',
    offline: 'bg-slate-500'
  };

  return (
    <aside className="w-64 md:w-72 bg-slate-900 border-r border-slate-800 flex flex-col h-full text-slate-300 select-none flex-shrink-0">
      {/* Top Workspace & Status Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-indigo-500/20">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-slate-100 text-base tracking-tight leading-tight flex items-center gap-2">
              Chatty
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                PRO
              </span>
            </h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  isSocketConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span className="text-xs text-slate-400">
                {isSocketConnected ? 'Realtime Connected' : 'Connecting...'}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setShowThemePicker(!showThemePicker)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          title="Change Workspace Theme"
        >
          <Palette className="w-4 h-4" />
        </button>
      </div>

      {/* Theme Accent Picker Drawer */}
      {showThemePicker && (
        <div className="p-3 bg-slate-950/80 border-b border-slate-800 backdrop-blur">
          <p className="text-xs font-semibold text-slate-400 mb-2 px-1">Accent Theme</p>
          <div className="flex items-center gap-2">
            {(Object.keys(THEME_CONFIGS) as ThemeAccent[]).map((t) => {
              const cfg = THEME_CONFIGS[t];
              return (
                <button
                  key={t}
                  onClick={() => {
                    onChangeTheme(t);
                    setShowThemePicker(false);
                  }}
                  className={`w-7 h-7 rounded-full ${cfg.primaryBg} flex items-center justify-center text-white text-xs font-bold transition-transform hover:scale-110 ${
                    currentTheme === t ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900' : ''
                  }`}
                  title={cfg.name}
                >
                  {currentTheme === t ? '✓' : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* User Switcher Dropdown / Active Profile Header */}
      <div className="relative px-3 py-2.5 border-b border-slate-800/80 bg-slate-900/50">
        <button
          onClick={() => setShowUserSwitcher(!showUserSwitcher)}
          className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-slate-800/60 transition-colors group"
        >
          <div className="flex items-center gap-2.5 text-left min-w-0">
            <div className="relative">
              <img
                src={currentUser.avatar}
                alt={currentUser.displayName}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-slate-800"
              />
              <span
                className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-slate-900 ${
                  statusColors[currentUser.status]
                }`}
              />
            </div>
            <div className="truncate">
              <div className="text-xs font-semibold text-slate-200 group-hover:text-white truncate">
                {currentUser.displayName}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {currentUser.statusMessage || `@${currentUser.username}`}
              </div>
            </div>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-slate-200 transition-transform" />
        </button>

        {/* User Switcher / Profile Options Popover */}
        {showUserSwitcher && (
          <div className="absolute left-3 right-3 top-14 bg-slate-950 border border-slate-800 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-2 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Switch Account Demo
            </div>
            <div className="space-y-1 mb-2">
              {allUsers.map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    onSwitchUser(u);
                    setShowUserSwitcher(false);
                  }}
                  className={`w-full flex items-center gap-2.5 p-2 rounded-lg text-xs transition-colors text-left ${
                    u.id === currentUser.id
                      ? 'bg-slate-800 text-white font-medium'
                      : 'text-slate-300 hover:bg-slate-800/50'
                  }`}
                >
                  <img src={u.avatar} alt={u.displayName} className="w-6 h-6 rounded-full object-cover" />
                  <div className="truncate flex-1">
                    <div>{u.displayName}</div>
                    <div className="text-[10px] text-slate-400">@{u.username}</div>
                  </div>
                  {u.id === currentUser.id && <span className="text-indigo-400 text-xs">Active</span>}
                </button>
              ))}
            </div>

            <div className="border-t border-slate-800 pt-1.5">
              <button
                onClick={() => {
                  setShowUserSwitcher(false);
                  onOpenProfileModal();
                }}
                className="w-full flex items-center gap-2 p-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-lg transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                Edit My Profile & Status
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Search Input */}
      <div className="p-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search channels & users..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950/60 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
          />
        </div>
      </div>

      {/* Channels & Direct Messages Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-1 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
        {/* Public / Workspace Channels */}
        <div>
          <div className="flex items-center justify-between px-2 mb-1.5">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Channels
            </span>
            <button
              onClick={onOpenCreateChannel}
              className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
              title="Create Channel"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-0.5">
            {publicChannels.map((chan) => {
              const isActive = chan.id === activeChannelId;
              return (
                <button
                  key={chan.id}
                  onClick={() => onSelectChannel(chan.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all group ${
                    isActive
                      ? `${themeConfig.activeSidebar} shadow-sm`
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {chan.type === 'private' ? (
                      <Lock className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-300" />
                    ) : (
                      <Hash className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-300" />
                    )}
                    <span className="truncate">{chan.name}</span>
                  </div>

                  {chan.unreadCount && chan.unreadCount > 0 ? (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-500 text-white">
                      {chan.unreadCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Direct Messages */}
        <div>
          <div className="flex items-center justify-between px-2 mb-1.5">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Direct Messages
            </span>
          </div>

          <div className="space-y-0.5">
            {allUsers
              .filter((u) => u.id !== currentUser.id)
              .map((usr) => {
                // Find matching DM channel if exists
                const dmChan = dmChannels.find(
                  (c) => c.recipientId === usr.id || c.members.includes(usr.id)
                );
                const isActive = dmChan && dmChan.id === activeChannelId;

                return (
                  <button
                    key={usr.id}
                    onClick={() => onSelectUserForDM(usr)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-all group ${
                      isActive
                        ? `${themeConfig.activeSidebar} shadow-sm`
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative flex-shrink-0">
                        <img
                          src={usr.avatar}
                          alt={usr.displayName}
                          className="w-5 h-5 rounded-full object-cover"
                        />
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full ring-1 ring-slate-900 ${
                            statusColors[usr.status]
                          }`}
                        />
                      </div>
                      <span className="truncate font-medium">{usr.displayName}</span>
                    </div>

                    {dmChan?.unreadCount && dmChan.unreadCount > 0 ? (
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-500 text-white">
                        {dmChan.unreadCount}
                      </span>
                    ) : null}
                  </button>
                );
              })}
          </div>
        </div>
      </div>

      {/* Footer / App Version */}
      <div className="p-3 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
        <span>Chatty Node WebSocket v2.4</span>
        <button
          onClick={onOpenProfileModal}
          className="text-slate-400 hover:text-slate-200 transition-colors"
        >
          Profile
        </button>
      </div>
    </aside>
  );
};
