import React, { useState } from 'react';
import { Search, X, Hash, MessageSquare, ChevronRight } from 'lucide-react';
import { Message, Channel, User } from '../types';

interface SearchModalProps {
  allMessages: Message[];
  channels: Channel[];
  usersMap: Map<string, User>;
  onClose: () => void;
  onSelectChannel: (channelId: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  allMessages,
  channels,
  usersMap,
  onClose,
  onSelectChannel
}) => {
  const [query, setQuery] = useState('');

  const filteredMessages = query.trim()
    ? allMessages.filter((m) =>
        m.content.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-start justify-center pt-20 p-4 animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 w-full max-w-xl shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all messages & channels..."
            className="w-full pl-10 pr-10 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Results list */}
        <div className="max-h-96 overflow-y-auto space-y-2 text-xs scrollbar-thin scrollbar-thumb-slate-800">
          {!query.trim() ? (
            <div className="text-center py-8 text-slate-500">
              Type to search for messages, attachments, or topics...
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              No matching messages found for "{query}".
            </div>
          ) : (
            filteredMessages.map((msg) => {
              const chan = channels.find((c) => c.id === msg.channelId);
              const sender = usersMap.get(msg.senderId);

              return (
                <button
                  key={msg.id}
                  onClick={() => {
                    if (chan) {
                      onSelectChannel(chan.id);
                      onClose();
                    }
                  }}
                  className="w-full text-left p-3 rounded-2xl bg-slate-950 border border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/40 transition-all space-y-1 group"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1 font-semibold text-indigo-400">
                      <Hash className="w-3 h-3" /> {chan?.name || 'channel'}
                    </span>
                    <span>{new Date(msg.timestamp).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-200">{sender?.displayName}:</span>
                    <span className="text-slate-300 truncate">{msg.content}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
          >
            Close Search
          </button>
        </div>
      </div>
    </div>
  );
};
