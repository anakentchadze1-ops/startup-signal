import { SeverityLevel, ThemeMeta } from '../data/complaints.ts';

export const THEME_STYLES: Record<
  ThemeMeta['colorKey'],
  {
    gradientHeader: string;
    gradientSoft: string;
    border: string;
    accentText: string;
    barFill: string;
    dotBg: string;
    ring: string;
  }
> = {
  coral: {
    gradientHeader: 'from-rose-500 via-pink-500 to-orange-400',
    gradientSoft: 'from-rose-50 via-pink-50/70 to-orange-50/50',
    border: 'border-rose-200',
    accentText: 'text-rose-700',
    barFill: 'bg-gradient-to-r from-rose-500 to-orange-400',
    dotBg: 'bg-rose-500',
    ring: 'focus-visible:ring-rose-400',
  },
  violet: {
    gradientHeader: 'from-violet-600 via-purple-500 to-fuchsia-500',
    gradientSoft: 'from-violet-50 via-purple-50/70 to-fuchsia-50/50',
    border: 'border-violet-200',
    accentText: 'text-violet-700',
    barFill: 'bg-gradient-to-r from-violet-600 to-fuchsia-500',
    dotBg: 'bg-violet-600',
    ring: 'focus-visible:ring-violet-400',
  },
  sky: {
    gradientHeader: 'from-sky-500 via-cyan-500 to-indigo-500',
    gradientSoft: 'from-sky-50 via-cyan-50/70 to-indigo-50/50',
    border: 'border-sky-200',
    accentText: 'text-sky-700',
    barFill: 'bg-gradient-to-r from-sky-500 to-indigo-500',
    dotBg: 'bg-sky-500',
    ring: 'focus-visible:ring-sky-400',
  },
  amber: {
    gradientHeader: 'from-amber-500 via-yellow-400 to-orange-400',
    gradientSoft: 'from-amber-50 via-yellow-50/80 to-orange-50/50',
    border: 'border-amber-200',
    accentText: 'text-amber-800',
    barFill: 'bg-gradient-to-r from-amber-500 to-yellow-400',
    dotBg: 'bg-amber-500',
    ring: 'focus-visible:ring-amber-400',
  },
  mint: {
    gradientHeader: 'from-emerald-500 via-teal-400 to-cyan-500',
    gradientSoft: 'from-emerald-50 via-teal-50/70 to-cyan-50/50',
    border: 'border-emerald-200',
    accentText: 'text-emerald-800',
    barFill: 'bg-gradient-to-r from-emerald-500 to-teal-400',
    dotBg: 'bg-emerald-500',
    ring: 'focus-visible:ring-emerald-400',
  },
};

export const SEVERITY_STYLES: Record<
  SeverityLevel,
  {
    textClass: string;
    bgClass: string;
    barClass: string;
  }
> = {
  critical: {
    textClass: 'text-rose-700',
    bgClass: 'bg-rose-50 border border-rose-200',
    barClass: 'bg-rose-500',
  },
  high: {
    textClass: 'text-amber-800',
    bgClass: 'bg-amber-50 border border-amber-200',
    barClass: 'bg-amber-500',
  },
  medium: {
    textClass: 'text-sky-800',
    bgClass: 'bg-sky-50 border border-sky-200',
    barClass: 'bg-sky-500',
  },
  low: {
    textClass: 'text-emerald-800',
    bgClass: 'bg-emerald-50 border border-emerald-200',
    barClass: 'bg-emerald-500',
  },
};
