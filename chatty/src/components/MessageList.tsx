import React, { useState, useEffect, useRef } from 'react';
import {
  Smile,
  Pin,
  Reply,
  Edit2,
  Trash2,
  Check,
  X,
  Copy,
  FileText,
  Download,
  Image as ImageIcon,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { Message, User, Reaction, Attachment } from '../types';
import { ThemeAccent, THEME_CONFIGS } from '../lib/theme';

interface MessageListProps {
  messages: Message[];
  usersMap: Map<string, User>;
  currentUser: User;
  typingUsers: { userId: string; displayName: string }[];
  onToggleReaction: (messageId: string, emoji: string) => void;
  onReplyToMessage: (message: Message) => void;
  onEditMessage: (messageId: string, content: string) => void;
  onPinMessage: (messageId: string) => void;
  onDeleteMessage: (messageId: string) => void;
  currentTheme: ThemeAccent;
}

const QUICK_EMOJIS = ['👍', '❤️', '🔥', '🚀', '😂', '🎉', '💡', '👀'];

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  usersMap,
  currentUser,
  typingUsers,
  onToggleReaction,
  onReplyToMessage,
  onEditMessage,
  onPinMessage,
  onDeleteMessage,
  currentTheme
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [hoveredMsgId, setHoveredMsgId] = useState<string | null>(null);
  const [showEmojiPickerForId, setShowEmojiPickerForId] = useState<string | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  const themeConfig = THEME_CONFIGS[currentTheme];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const handleStartEdit = (msg: Message) => {
    setEditingId(msg.id);
    setEditContent(msg.content);
  };

  const handleSaveEdit = (msgId: string) => {
    if (editContent.trim()) {
      onEditMessage(msgId, editContent.trim());
    }
    setEditingId(null);
  };

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // Helper to format timestamps nicely
  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDateLabel = (isoString: string) => {
    const date = new Date(isoString);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) return 'Today';
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Basic Content Formatter (Code block, Bold, URLs)
  const renderFormattedContent = (content: string, msgId: string) => {
    if (!content) return null;

    // Check for code blocks
    const codeBlockRegex = /```([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', text: content.substring(lastIndex, match.index) });
      }
      parts.push({ type: 'code', code: match[1].trim() });
      lastIndex = codeBlockRegex.lastIndex;
    }
    if (lastIndex < content.length) {
      parts.push({ type: 'text', text: content.substring(lastIndex) });
    }

    return (
      <div className="space-y-1 text-slate-200 text-sm leading-relaxed">
        {parts.map((part, idx) => {
          if (part.type === 'code') {
            return (
              <div key={idx} className="my-2 rounded-xl bg-slate-950 border border-slate-800 p-3 relative font-mono text-xs overflow-x-auto">
                <div className="flex items-center justify-between text-slate-500 mb-2 border-b border-slate-800/80 pb-1.5 text-[11px]">
                  <span>Code Snippet</span>
                  <button
                    onClick={() => handleCopyCode(part.code, `${msgId}_${idx}`)}
                    className="flex items-center gap-1 hover:text-slate-200 transition-colors"
                  >
                    {copiedCodeId === `${msgId}_${idx}` ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-indigo-300 whitespace-pre-wrap">{part.code}</pre>
              </div>
            );
          }

          // Simple Bold & Line Break Parsing
          return (
            <p key={idx} className="whitespace-pre-wrap">
              {part.text.split('**').map((subText, i) =>
                i % 2 === 1 ? <strong key={i} className="font-semibold text-white">{subText}</strong> : subText
              )}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-800 bg-slate-950/40">
      {messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-indigo-400">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <p className="text-sm">No messages here yet. Be the first to start the conversation!</p>
        </div>
      ) : (
        messages.map((msg, index) => {
          const sender = usersMap.get(msg.senderId) || {
            id: msg.senderId,
            username: 'unknown',
            displayName: 'Unknown User',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            status: 'offline'
          };

          const isSelf = msg.senderId === currentUser.id;
          const showDateHeader =
            index === 0 ||
            new Date(msg.timestamp).toDateString() !==
              new Date(messages[index - 1].timestamp).toDateString();

          // Reply target message
          const replyTarget = msg.replyToId ? messages.find((m) => m.id === msg.replyToId) : null;
          const replySender = replyTarget ? usersMap.get(replyTarget.senderId) : null;

          return (
            <React.Fragment key={msg.id}>
              {/* Date Separator Header */}
              {showDateHeader && (
                <div className="flex items-center my-6">
                  <div className="flex-1 border-t border-slate-800" />
                  <span className="px-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider bg-slate-900/80 rounded-full border border-slate-800/80 py-0.5">
                    {formatDateLabel(msg.timestamp)}
                  </span>
                  <div className="flex-1 border-t border-slate-800" />
                </div>
              )}

              {/* Message Item Card */}
              <div
                onMouseEnter={() => setHoveredMsgId(msg.id)}
                onMouseLeave={() => {
                  setHoveredMsgId(null);
                  setShowEmojiPickerForId(null);
                }}
                className={`relative group flex gap-3.5 p-3 rounded-2xl transition-all ${
                  hoveredMsgId === msg.id ? 'bg-slate-900/60 shadow-sm border border-slate-800/60' : 'bg-transparent'
                } ${msg.isPinned ? 'border-l-2 border-indigo-500 bg-indigo-950/10' : ''}`}
              >
                {/* Sender Avatar */}
                <div className="relative flex-shrink-0">
                  <img
                    src={sender.avatar}
                    alt={sender.displayName}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-800"
                  />
                  <span
                    className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-slate-900 ${
                      sender.status === 'online'
                        ? 'bg-emerald-500'
                        : sender.status === 'away'
                        ? 'bg-amber-500'
                        : 'bg-slate-500'
                    }`}
                  />
                </div>

                {/* Message Body */}
                <div className="flex-1 min-w-0">
                  {/* Header info */}
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-slate-100 text-sm hover:underline cursor-pointer">
                      {sender.displayName}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">@{sender.username}</span>
                    <span className="text-[11px] text-slate-500">{formatTime(msg.timestamp)}</span>

                    {msg.isEdited && (
                      <span className="text-[10px] text-slate-500 italic">(edited)</span>
                    )}

                    {msg.isPinned && (
                      <span className="flex items-center gap-1 text-[10px] text-indigo-400 font-semibold bg-indigo-500/10 px-1.5 py-0.2 rounded border border-indigo-500/20">
                        <Pin className="w-2.5 h-2.5" /> Pinned
                      </span>
                    )}
                  </div>

                  {/* Reply Reference Preview */}
                  {replyTarget && (
                    <div className="mb-2 p-2 rounded-xl bg-slate-950/80 border-l-2 border-indigo-500 text-xs text-slate-400 flex items-center gap-2">
                      <Reply className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="font-semibold text-slate-300">
                        Replying to {replySender?.displayName || 'User'}:
                      </span>
                      <span className="truncate italic">{replyTarget.content}</span>
                    </div>
                  )}

                  {/* Message Content / Edit Input */}
                  {editingId === msg.id ? (
                    <div className="space-y-2 mt-1">
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full p-2.5 text-sm bg-slate-950 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500"
                        rows={2}
                      />
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSaveEdit(msg.id)}
                          className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                        >
                          Save Changes
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    renderFormattedContent(msg.content, msg.id)
                  )}

                  {/* Attachments Display */}
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {msg.attachments.map((att) => {
                        if (att.type === 'image') {
                          return (
                            <div key={att.id} className="relative group/img overflow-hidden rounded-xl border border-slate-800 max-w-sm">
                              <img
                                src={att.url}
                                alt={att.name}
                                onClick={() => setPreviewImageUrl(att.url)}
                                className="max-h-60 object-cover rounded-xl cursor-pointer hover:scale-105 transition-transform"
                              />
                            </div>
                          );
                        }
                        return (
                          <a
                            key={att.id}
                            href={att.url}
                            download={att.name}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors text-xs text-slate-200"
                          >
                            <FileText className="w-5 h-5 text-indigo-400" />
                            <div>
                              <div className="font-semibold truncate max-w-[180px]">{att.name}</div>
                              <div className="text-[10px] text-slate-500">{att.size || 'Attachment'}</div>
                            </div>
                            <Download className="w-4 h-4 text-slate-400" />
                          </a>
                        );
                      })}
                    </div>
                  )}

                  {/* Reactions List */}
                  {msg.reactions && msg.reactions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                      {msg.reactions.map((r) => {
                        const hasReacted = r.users.includes(currentUser.id);
                        return (
                          <button
                            key={r.emoji}
                            onClick={() => onToggleReaction(msg.id, r.emoji)}
                            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border transition-all ${
                              hasReacted
                                ? `${themeConfig.badgeBg} ring-1 ring-indigo-500/50`
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                            }`}
                          >
                            <span>{r.emoji}</span>
                            <span className="text-[11px]">{r.count}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Floating Hover Action Toolbar */}
                {hoveredMsgId === msg.id && editingId !== msg.id && (
                  <div className="absolute right-3 -top-3.5 bg-slate-900 border border-slate-700 rounded-xl shadow-xl p-1 flex items-center gap-1 z-20 animate-in fade-in duration-100">
                    {/* Quick Emoji Reaction Trigger */}
                    <button
                      onClick={() =>
                        setShowEmojiPickerForId(showEmojiPickerForId === msg.id ? null : msg.id)
                      }
                      className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors"
                      title="Add Reaction"
                    >
                      <Smile className="w-3.5 h-3.5" />
                    </button>

                    {/* Reply */}
                    <button
                      onClick={() => onReplyToMessage(msg)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-colors"
                      title="Reply"
                    >
                      <Reply className="w-3.5 h-3.5" />
                    </button>

                    {/* Pin Toggle */}
                    <button
                      onClick={() => onPinMessage(msg.id)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        msg.isPinned
                          ? 'text-indigo-400 bg-indigo-500/10'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                      }`}
                      title={msg.isPinned ? 'Unpin' : 'Pin Message'}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>

                    {/* Edit & Delete for Message Owner */}
                    {isSelf && (
                      <>
                        <button
                          onClick={() => handleStartEdit(msg)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteMessage(msg.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                )}

                {/* Emoji Quick Picker Popover */}
                {showEmojiPickerForId === msg.id && (
                  <div className="absolute right-3 top-6 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-2 z-30 flex items-center gap-1.5 animate-in fade-in zoom-in-95">
                    {QUICK_EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => {
                          onToggleReaction(msg.id, emoji);
                          setShowEmojiPickerForId(null);
                        }}
                        className="w-8 h-8 rounded-xl hover:bg-slate-800 flex items-center justify-center text-base transition-transform hover:scale-125"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </React.Fragment>
          );
        })
      )}

      {/* Real-time Typing Status Indicator */}
      {typingUsers.length > 0 && (
        <div className="flex items-center gap-2 text-xs text-indigo-400 italic px-3 py-1">
          <span className="flex gap-1">
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" />
          </span>
          <span>
            {typingUsers.map((u) => u.displayName).join(', ')}{' '}
            {typingUsers.length === 1 ? 'is' : 'are'} typing...
          </span>
        </div>
      )}

      <div ref={messagesEndRef} />

      {/* Lightbox / Image Preview Modal */}
      {previewImageUrl && (
        <div
          onClick={() => setPreviewImageUrl(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img src={previewImageUrl} alt="Preview" className="max-w-full max-h-[85vh] rounded-2xl object-contain" />
            <button
              onClick={() => setPreviewImageUrl(null)}
              className="absolute -top-12 right-0 p-2 text-white bg-slate-800/80 rounded-full hover:bg-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
