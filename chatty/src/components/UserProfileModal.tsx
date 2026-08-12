import React, { useState } from 'react';
import { X, User as UserIcon, Camera, Check } from 'lucide-react';
import { User, UserStatus } from '../types';
import { ThemeAccent, THEME_CONFIGS } from '../lib/theme';

interface UserProfileModalProps {
  currentUser: User;
  onClose: () => void;
  onSaveProfile: (
    status: UserStatus,
    statusMessage?: string,
    displayName?: string,
    avatar?: string,
    bio?: string
  ) => void;
  currentTheme: ThemeAccent;
}

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  currentUser,
  onClose,
  onSaveProfile,
  currentTheme
}) => {
  const [displayName, setDisplayName] = useState(currentUser.displayName);
  const [status, setStatus] = useState<UserStatus>(currentUser.status);
  const [statusMessage, setStatusMessage] = useState(currentUser.statusMessage || '');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [avatar, setAvatar] = useState(currentUser.avatar);

  const themeConfig = THEME_CONFIGS[currentTheme];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(status, statusMessage, displayName, avatar, bio);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-indigo-400" />
            Edit Profile & Status
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          {/* Avatar Selector */}
          <div>
            <label className="block font-semibold text-slate-300 mb-2">Profile Picture</label>
            <div className="flex items-center gap-3">
              <img
                src={avatar}
                alt="Profile"
                className="w-14 h-14 rounded-full object-cover ring-2 ring-indigo-500"
              />
              <div className="flex flex-wrap gap-2">
                {AVATAR_PRESETS.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setAvatar(url)}
                    className={`relative rounded-full overflow-hidden w-9 h-9 border-2 transition-transform hover:scale-105 ${
                      avatar === url ? 'border-indigo-500 ring-2 ring-indigo-500/50' : 'border-transparent'
                    }`}
                  >
                    <img src={url} alt={`Preset ${i}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Display Name */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Display Name</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Status Selection */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">Presence Status</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'online', label: 'Online', color: 'bg-emerald-500' },
                { id: 'away', label: 'Away', color: 'bg-amber-500' },
                { id: 'busy', label: 'Busy', color: 'bg-rose-500' },
                { id: 'offline', label: 'Invisible', color: 'bg-slate-500' }
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStatus(s.id as UserStatus)}
                  className={`p-2 rounded-xl border flex items-center justify-center gap-2 font-semibold transition-all ${
                    status === s.id
                      ? 'border-indigo-500 bg-indigo-500/10 text-white'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${s.color}`} />
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Status Message */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Status Message</label>
            <input
              type="text"
              value={statusMessage}
              onChange={(e) => setStatusMessage(e.target.value)}
              placeholder="e.g. Working on new socket API 🚀"
              className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Bio */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">About Me / Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Brief description about yourself"
              rows={2}
              className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-5 py-2 rounded-xl font-bold text-white shadow-lg ${themeConfig.primaryBg} ${themeConfig.primaryHover}`}
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
