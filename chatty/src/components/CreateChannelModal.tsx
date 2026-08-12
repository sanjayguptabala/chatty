import React, { useState } from 'react';
import { X, Hash, Lock, Users } from 'lucide-react';
import { ThemeAccent, THEME_CONFIGS } from '../lib/theme';

interface CreateChannelModalProps {
  onClose: () => void;
  onCreateChannel: (name: string, type: 'public' | 'private', description?: string) => void;
  currentTheme: ThemeAccent;
}

export const CreateChannelModal: React.FC<CreateChannelModalProps> = ({
  onClose,
  onCreateChannel,
  currentTheme
}) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<'public' | 'private'>('public');
  const [description, setDescription] = useState('');

  const themeConfig = THEME_CONFIGS[currentTheme];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateChannel(
      name.toLowerCase().trim().replace(/\s+/g, '-'),
      type,
      description.trim()
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Hash className="w-5 h-5 text-indigo-400" />
            Create Channel
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">Channel Name</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold">#</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. project-updates"
                className="w-full pl-7 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">Visibility</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType('public')}
                className={`p-3 rounded-xl border flex items-center gap-2 text-left transition-all ${
                  type === 'public'
                    ? 'border-indigo-500 bg-indigo-500/10 text-white'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Hash className="w-4 h-4 text-indigo-400" />
                <div>
                  <div className="font-bold">Public</div>
                  <div className="text-[10px] text-slate-500">Anyone can join</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setType('private')}
                className={`p-3 rounded-xl border flex items-center gap-2 text-left transition-all ${
                  type === 'private'
                    ? 'border-indigo-500 bg-indigo-500/10 text-white'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Lock className="w-4 h-4 text-indigo-400" />
                <div>
                  <div className="font-bold">Private</div>
                  <div className="text-[10px] text-slate-500">By invite only</div>
                </div>
              </button>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">Description (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this channel about?"
              rows={3}
              className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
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
              Create Channel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
