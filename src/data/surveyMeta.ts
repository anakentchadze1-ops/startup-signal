import {
  Q1OptionId,
  Q2OptionId,
  Q4OptionId,
  Q6OptionId,
} from '../utils/teamStorage.ts';

export const Q1_OPTIONS: Array<{ id: Q1OptionId; emoji: string; bg: string }> = [
  { id: 'many', emoji: '😤', bg: 'bg-rose-400 text-slate-950' },
  { id: 'once_twice', emoji: '🙂', bg: 'bg-[#E8FF00] text-slate-950' },
  { id: 'wanted', emoji: '🤔', bg: 'bg-sky-300 text-slate-950' },
  { id: 'never', emoji: '😇', bg: 'bg-emerald-300 text-slate-950' },
];

export const Q2_OPTIONS: Array<{ id: Q2OptionId; emoji: string; color: string }> = [
  { id: 'slow_response', emoji: '⏳', color: 'bg-amber-300 text-slate-950' },
  { id: 'hidden_fees', emoji: '💸', color: 'bg-rose-400 text-slate-950' },
  { id: 'no_human', emoji: '🤖', color: 'bg-violet-400 text-white' },
  { id: 'unclear_info', emoji: '🌫️', color: 'bg-sky-300 text-slate-950' },
  { id: 'passed_around', emoji: '🔁', color: 'bg-orange-300 text-slate-950' },
  { id: 'other', emoji: '✍️', color: 'bg-emerald-300 text-slate-950' },
];

export const Q3_EMOJIS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: '😵',
  2: '😕',
  3: '🙂',
  4: '😊',
  5: '🤩',
};

export const Q4_OPTIONS: Array<{ id: Q4OptionId; emoji: string; color: string }> = [
  { id: 'ai_themes', emoji: '🧩', color: 'bg-violet-500 text-white' },
  { id: 'real_quotes', emoji: '💬', color: 'bg-rose-400 text-slate-950' },
  { id: 'signal_map', emoji: '🗺️', color: 'bg-sky-400 text-slate-950' },
  { id: 'startup_ideas', emoji: '💡', color: 'bg-[#E8FF00] text-slate-950' },
  { id: 'ask_questions', emoji: '❓', color: 'bg-emerald-400 text-slate-950' },
];

export const Q6_OPTIONS: Array<{ id: Q6OptionId; emoji: string; color: string }> = [
  { id: 'definitely', emoji: '👍', color: 'bg-emerald-400 text-slate-950' },
  { id: 'maybe', emoji: '🙂', color: 'bg-[#E8FF00] text-slate-950' },
  { id: 'probably_not', emoji: '👎', color: 'bg-rose-400 text-slate-950' },
];
