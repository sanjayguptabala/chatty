import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Monitor,
  Users,
  Volume2
} from 'lucide-react';
import { CallState, User } from '../types';

interface CallModalProps {
  call: CallState;
  usersMap: Map<string, User>;
  currentUser: User;
  onEndCall: () => void;
}

export const CallModal: React.FC<CallModalProps> = ({
  call,
  usersMap,
  currentUser,
  onEndCall
}) => {
  const [isMuted, setIsMuted] = useState(call.isMuted);
  const [isCameraOff, setIsCameraOff] = useState(call.isCameraOff);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const participants = call.participants.map((pid) => usersMap.get(pid) || {
    id: pid,
    displayName: 'Participant',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    username: 'user',
    status: 'online'
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-between p-6 animate-in fade-in duration-200">
      {/* Top Bar */}
      <div className="w-full max-w-5xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-white font-bold text-sm tracking-wide">
            Chatty {call.type === 'video' ? 'Video' : 'Audio'} Call
          </span>
          <span className="text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-2.5 py-0.5 rounded-full">
            {formatDuration(elapsedSeconds)}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Users className="w-4 h-4 text-indigo-400" />
          <span>{participants.length} connected</span>
        </div>
      </div>

      {/* Video / Audio Participant Grid */}
      <div className="w-full max-w-5xl flex-1 my-6 grid grid-cols-1 md:grid-cols-2 gap-4 items-center justify-center">
        {participants.map((usr) => (
          <div
            key={usr.id}
            className="relative bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden h-64 md:h-80 flex flex-col items-center justify-center shadow-2xl group"
          >
            {call.type === 'video' && !isCameraOff ? (
              <div className="absolute inset-0 bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center">
                <img
                  src={usr.avatar}
                  alt={usr.displayName}
                  className="w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-slate-950/30" />
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <div className="relative">
                  <img
                    src={usr.avatar}
                    alt={usr.displayName}
                    className="w-24 h-24 rounded-full object-cover ring-4 ring-indigo-500/30 animate-pulse"
                  />
                  <div className="absolute -inset-2 rounded-full border-2 border-indigo-500/40 animate-ping" />
                </div>
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-emerald-400 animate-bounce" />
                  <span className="text-xs font-medium text-emerald-400">Audio Active</span>
                </div>
              </div>
            )}

            {/* Label overlay */}
            <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur border border-slate-800/80 px-3 py-1.5 rounded-xl flex items-center gap-2">
              <span className="text-xs font-bold text-white">
                {usr.displayName} {usr.id === currentUser.id ? '(You)' : ''}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Floating Control Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 shadow-2xl flex items-center gap-4">
        <button
          onClick={() => setIsMuted(!isMuted)}
          className={`p-3 rounded-xl transition-all ${
            isMuted
              ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
          }`}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <button
          onClick={() => setIsCameraOff(!isCameraOff)}
          className={`p-3 rounded-xl transition-all ${
            isCameraOff
              ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
          }`}
          title={isCameraOff ? 'Turn Camera On' : 'Turn Camera Off'}
        >
          {isCameraOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
        </button>

        <button
          onClick={() => setIsScreenSharing(!isScreenSharing)}
          className={`p-3 rounded-xl transition-all ${
            isScreenSharing
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
          }`}
          title="Share Screen"
        >
          <Monitor className="w-5 h-5" />
        </button>

        <div className="h-6 w-px bg-slate-800" />

        <button
          onClick={onEndCall}
          className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-rose-600/30 transition-all hover:scale-105"
        >
          <PhoneOff className="w-4 h-4" />
          <span>End Call</span>
        </button>
      </div>
    </div>
  );
};
