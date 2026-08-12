export type ThemeAccent = 'indigo' | 'emerald' | 'violet' | 'amber' | 'rose';

export interface ThemeConfig {
  id: ThemeAccent;
  name: string;
  primaryBg: string;
  primaryHover: string;
  ring: string;
  badgeBg: string;
  activeSidebar: string;
}

export const THEME_CONFIGS: Record<ThemeAccent, ThemeConfig> = {
  indigo: {
    id: 'indigo',
    name: 'Indigo Pulse',
    primaryBg: 'bg-indigo-600',
    primaryHover: 'hover:bg-indigo-700',
    ring: 'focus:ring-indigo-500',
    badgeBg: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    activeSidebar: 'bg-indigo-600/15 text-indigo-400 font-medium border-r-2 border-indigo-500'
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Matrix',
    primaryBg: 'bg-emerald-600',
    primaryHover: 'hover:bg-emerald-700',
    ring: 'focus:ring-emerald-500',
    badgeBg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    activeSidebar: 'bg-emerald-600/15 text-emerald-400 font-medium border-r-2 border-emerald-500'
  },
  violet: {
    id: 'violet',
    name: 'Violet Twilight',
    primaryBg: 'bg-violet-600',
    primaryHover: 'hover:bg-violet-700',
    ring: 'focus:ring-violet-500',
    badgeBg: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
    activeSidebar: 'bg-violet-600/15 text-violet-400 font-medium border-r-2 border-violet-500'
  },
  amber: {
    id: 'amber',
    name: 'Sunset Amber',
    primaryBg: 'bg-amber-600',
    primaryHover: 'hover:bg-amber-700',
    ring: 'focus:ring-amber-500',
    badgeBg: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    activeSidebar: 'bg-amber-600/15 text-amber-400 font-medium border-r-2 border-amber-500'
  },
  rose: {
    id: 'rose',
    name: 'Rose Neon',
    primaryBg: 'bg-rose-600',
    primaryHover: 'hover:bg-rose-700',
    ring: 'focus:ring-rose-500',
    badgeBg: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    activeSidebar: 'bg-rose-600/15 text-rose-400 font-medium border-r-2 border-rose-500'
  }
};
