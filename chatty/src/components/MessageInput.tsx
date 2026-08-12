import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Paperclip,
  Smile,
  X,
  Bold,
  Code,
  Quote,
  Mic,
  Image as ImageIcon,
  Sparkles,
  Square
} from 'lucide-react';
import { Message, Attachment } from '../types';
import { ThemeAccent, THEME_CONFIGS } from '../lib/theme';

interface MessageInputProps {
  onSendMessage: (content: string, attachments?: Attachment[], replyToId?: string) => void;
  replyToMessage: Message | null;
  onCancelReply: () => void;
  onStartTyping: () => void;
  onStopTyping: () => void;
  currentTheme: ThemeAccent;
}

const EMOJI_LIST = ['😊', '😂', '🔥', '🚀', '❤️', '👍', '🎉', '💡', '💯', '✨', '🙌', '😎', '💻', '🎨', '⚡', '🤖'];

export const MessageInput: React.FC<MessageInputProps> = ({
  onSendMessage,
  replyToMessage,
  onCancelReply,
  onStartTyping,
  onStopTyping,
  currentTheme
}) => {
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimerRef = useRef<any>(null);
  const recordingIntervalRef = useRef<any>(null);

  const themeConfig = THEME_CONFIGS[currentTheme];

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [content]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);

    // Typing Status logic
    onStartTyping();
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      onStopTyping();
    }, 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (!content.trim() && attachments.length === 0) return;

    onSendMessage(content.trim(), attachments, replyToMessage?.id);
    setContent('');
    setAttachments([]);
    onCancelReply();
    onStopTyping();
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const isImg = file.type.startsWith('image/');
        const newAttachment: Attachment = {
          id: 'att_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
          name: file.name,
          type: isImg ? 'image' : 'file',
          url: event.target?.result as string,
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        };
        setAttachments((prev) => [...prev, newAttachment]);
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const insertFormatting = (syntax: string) => {
    if (!textareaRef.current) return;
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const selected = content.substring(start, end);
    let replacement = '';

    if (syntax === 'bold') replacement = `**${selected || 'bold text'}**`;
    if (syntax === 'code') replacement = `\`\`\`\n${selected || '// code here'}\n\`\`\``;
    if (syntax === 'quote') replacement = `> ${selected || 'quote text'}`;

    const newContent = content.substring(0, start) + replacement + content.substring(end);
    setContent(newContent);
  };

  // Simulated Voice Recorder
  const handleToggleVoiceRecord = () => {
    if (isRecordingVoice) {
      clearInterval(recordingIntervalRef.current);
      setIsRecordingVoice(false);
      // Attach voice recording mock
      const voiceAttachment: Attachment = {
        id: 'voice_' + Date.now(),
        name: `Voice Note (${recordingDuration}s).mp3`,
        type: 'file',
        url: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
        size: '0.4 MB'
      };
      setAttachments((prev) => [...prev, voiceAttachment]);
      setRecordingDuration(0);
    } else {
      setIsRecordingVoice(true);
      setRecordingDuration(0);
      recordingIntervalRef.current = setInterval(() => {
        setRecordingDuration((d) => d + 1);
      }, 1000);
    }
  };

  return (
    <div className="p-3 md:p-4 bg-slate-900 border-t border-slate-800">
      {/* Replying-To Banner */}
      {replyToMessage && (
        <div className="mb-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs text-slate-300 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-center gap-2 truncate">
            <span className="font-semibold text-indigo-400">Replying:</span>
            <span className="truncate italic text-slate-400">{replyToMessage.content}</span>
          </div>
          <button
            onClick={onCancelReply}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Attachments Preview Area */}
      {attachments.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {attachments.map((att, idx) => (
            <div
              key={att.id}
              className="relative group p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs text-slate-200"
            >
              {att.type === 'image' ? (
                <img src={att.url} alt={att.name} className="w-8 h-8 rounded-lg object-cover" />
              ) : (
                <Paperclip className="w-4 h-4 text-indigo-400" />
              )}
              <span className="truncate max-w-[120px]">{att.name}</span>
              <button
                onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                className="p-1 text-slate-400 hover:text-rose-400 rounded-full hover:bg-slate-800"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Main Input Box Container */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all p-2">
        {/* Text Area */}
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message... (Press Enter to send, Shift+Enter for new line)"
          rows={1}
          className="w-full bg-transparent px-3 py-1.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none resize-none min-h-[40px] max-h-[120px]"
        />

        {/* Toolbar Row */}
        <div className="flex items-center justify-between border-t border-slate-800/60 pt-2 px-1">
          {/* Formatting & Attachment Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
              title="Attach File or Image"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />

            <button
              onClick={() => insertFormatting('bold')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors hidden sm:block"
              title="Bold Text"
            >
              <Bold className="w-4 h-4" />
            </button>

            <button
              onClick={() => insertFormatting('code')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors hidden sm:block"
              title="Code Block"
            >
              <Code className="w-4 h-4" />
            </button>

            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800/80 transition-colors"
              title="Emoji Picker"
            >
              <Smile className="w-4 h-4" />
            </button>

            {/* Voice Record Toggle */}
            <button
              onClick={handleToggleVoiceRecord}
              className={`p-1.5 rounded-lg transition-colors flex items-center gap-1 ${
                isRecordingVoice
                  ? 'bg-rose-500/20 text-rose-400 animate-pulse border border-rose-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
              title={isRecordingVoice ? 'Stop Recording' : 'Record Voice Note'}
            >
              {isRecordingVoice ? (
                <>
                  <Square className="w-4 h-4 fill-current" />
                  <span className="text-xs font-mono font-bold">{recordingDuration}s</span>
                </>
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={!content.trim() && attachments.length === 0}
            className={`px-4 py-1.5 rounded-xl font-semibold text-xs flex items-center gap-1.5 transition-all shadow-md ${
              content.trim() || attachments.length > 0
                ? `${themeConfig.primaryBg} ${themeConfig.primaryHover} text-white`
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Emoji Picker Popover */}
      {showEmojiPicker && (
        <div className="absolute left-6 bottom-20 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-3 z-30 w-64 animate-in fade-in zoom-in-95">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2 text-xs font-bold text-slate-400">
            <span>Quick Emojis</span>
            <button
              onClick={() => setShowEmojiPicker(false)}
              className="text-slate-500 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {EMOJI_LIST.map((emoji) => (
              <button
                key={emoji}
                onClick={() => {
                  setContent((prev) => prev + emoji);
                  setShowEmojiPicker(false);
                }}
                className="p-2 rounded-xl hover:bg-slate-800 text-lg flex items-center justify-center transition-transform hover:scale-125"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
