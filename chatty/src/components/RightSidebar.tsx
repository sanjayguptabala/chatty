import React, { useState } from 'react';
import {
  X,
  Users,
  Image as ImageIcon,
  Pin,
  FileText,
  Lock,
  Hash,
  Download
} from 'lucide-react';
import { Channel, User, Message, Attachment } from '../types';

interface RightSidebarProps {
  channel: Channel;
  members: User[];
  messages: Message[];
  onClose: () => void;
  onUnpinMessage: (messageId: string) => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({
  channel,
  members,
  messages,
  onClose,
  onUnpinMessage
}) => {
  const [activeTab, setActiveTab] = useState<'members' | 'media' | 'pinned'>('members');

  // Extract all attachments from channel messages
  const attachments: { attachment: Attachment; sender: User | undefined; timestamp: string }[] = [];
  messages.forEach((msg) => {
    if (msg.attachments) {
      msg.attachments.forEach((att) => {
        attachments.push({
          attachment: att,
          sender: members.find((m) => m.id === msg.senderId),
          timestamp: msg.timestamp
        });
      });
    }
  });

  const pinnedMessages = messages.filter((m) => m.isPinned);

  return (
    <aside className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col h-full text-slate-300 z-20 flex-shrink-0 animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-slate-100 text-sm">
          {channel.type === 'private' ? <Lock className="w-4 h-4 text-indigo-400" /> : <Hash className="w-4 h-4 text-slate-400" />}
          <span className="truncate">{channel.name} Info</span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs Bar */}
      <div className="flex border-b border-slate-800 bg-slate-950/40 px-2 pt-2">
        <button
          onClick={() => setActiveTab('members')}
          className={`flex-1 pb-2 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-all ${
            activeTab === 'members'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Members ({members.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('media')}
          className={`flex-1 pb-2 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-all ${
            activeTab === 'media'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Media ({attachments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('pinned')}
          className={`flex-1 pb-2 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-all ${
            activeTab === 'pinned'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Pin className="w-3.5 h-3.5" />
          <span>Pinned ({pinnedMessages.length})</span>
        </button>
      </div>

      {/* Tab Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
        {activeTab === 'members' && (
          <div className="space-y-3">
            {members.map((usr) => (
              <div
                key={usr.id}
                className="flex items-center justify-between p-2 rounded-xl bg-slate-950/50 border border-slate-800/80 hover:border-slate-700 transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative flex-shrink-0">
                    <img
                      src={usr.avatar}
                      alt={usr.displayName}
                      className="w-9 h-9 rounded-full object-cover"
                    />
                    <span
                      className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-slate-900 ${
                        usr.status === 'online'
                          ? 'bg-emerald-500'
                          : usr.status === 'away'
                          ? 'bg-amber-500'
                          : 'bg-slate-500'
                      }`}
                    />
                  </div>
                  <div className="truncate">
                    <div className="font-semibold text-slate-200 text-xs truncate">
                      {usr.displayName}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {usr.role || `@${usr.username}`}
                    </div>
                  </div>
                </div>

                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 capitalize">
                  {usr.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'media' && (
          <div>
            {attachments.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">
                No shared files or media in this channel yet.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {attachments.map((item, idx) => {
                  if (item.attachment.type === 'image') {
                    return (
                      <div key={idx} className="relative group overflow-hidden rounded-xl border border-slate-800">
                        <img
                          src={item.attachment.url}
                          alt={item.attachment.name}
                          className="w-full h-24 object-cover hover:scale-105 transition-transform"
                        />
                      </div>
                    );
                  }
                  return (
                    <a
                      key={idx}
                      href={item.attachment.url}
                      download={item.attachment.name}
                      target="_blank"
                      rel="noreferrer"
                      className="col-span-2 flex items-center gap-3 p-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs text-slate-200"
                    >
                      <FileText className="w-5 h-5 text-indigo-400" />
                      <div className="truncate flex-1">
                        <div className="font-semibold truncate">{item.attachment.name}</div>
                        <div className="text-[10px] text-slate-500">{item.attachment.size}</div>
                      </div>
                      <Download className="w-4 h-4 text-slate-400" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'pinned' && (
          <div className="space-y-3">
            {pinnedMessages.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">
                No pinned messages in this channel. Hover any message and click the pin icon!
              </div>
            ) : (
              pinnedMessages.map((msg) => {
                const sender = members.find((m) => m.id === msg.senderId);
                return (
                  <div
                    key={msg.id}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2 relative group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img
                          src={sender?.avatar}
                          alt={sender?.displayName}
                          className="w-5 h-5 rounded-full object-cover"
                        />
                        <span className="text-xs font-bold text-slate-200">
                          {sender?.displayName}
                        </span>
                      </div>
                      <button
                        onClick={() => onUnpinMessage(msg.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 rounded hover:bg-slate-800"
                        title="Unpin Message"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-300 line-clamp-3">{msg.content}</p>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
