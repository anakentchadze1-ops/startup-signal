import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Bot, ChevronDown, Send, Sparkles, User } from 'lucide-react';
import { ComplaintItem, PHOTOS, SEVERITY_EMOJI, THEMES } from '../data/complaints.ts';
import { Language, translations } from '../i18n/translations.ts';
import { answerQuestionHeuristic } from '../utils/heuristicEngine.ts';
import { StoredChatTurn } from '../utils/teamStorage.ts';
import { THEME_STYLES } from '../utils/themeColors.ts';
import { MagneticButton, MarqueeRibbon, SplitPosterText, ZigzagDivider } from './AvantGardeArt.tsx';
import { SafeImage } from './SafeImage.tsx';

interface AskAgentViewProps {
  lang: Language;
  complaints: ComplaintItem[];
  savedTurns: StoredChatTurn[];
  onSaveTurns: (turns: StoredChatTurn[]) => void;
  onJumpToComplaint: (complaintId: string) => void;
  externalAskTrigger?: number;
}

type ChatTurn = StoredChatTurn;

function TypedAnswer({ text, animate }: { text: string; animate: boolean }) {
  const [visibleLen, setVisibleLen] = useState(animate ? 0 : text.length);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!animate || prefersReduced) {
      setVisibleLen(text.length);
      return;
    }

    setVisibleLen(0);
    const interval = window.setInterval(() => {
      setVisibleLen((prev) => {
        if (prev >= text.length) {
          window.clearInterval(interval);
          return prev;
        }
        return Math.min(text.length, prev + 4);
      });
    }, 16);

    return () => window.clearInterval(interval);
  }, [text, animate]);

  return <span>{text.slice(0, visibleLen)}</span>;
}

export function AskAgentView({
  lang,
  complaints,
  savedTurns,
  onSaveTurns,
  onJumpToComplaint,
  externalAskTrigger,
}: AskAgentViewProps) {
  const t = translations[lang];
  const [question, setQuestion] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [expandedDetails, setExpandedDetails] = useState<Record<string, boolean>>({});

  const starterTurn = (() => {
    const starterQuestion = translations[lang].ask.suggestions[0];
    const starter = answerQuestionHeuristic(starterQuestion, complaints, lang);
    return {
      id: 'starter-turn',
      question: starterQuestion,
      answer: starter.answer,
      citedComplaintIds: starter.citedComplaintIds,
      mode: starter.mode,
    } as ChatTurn;
  })();

  const turns = savedTurns.length > 0 ? savedTurns : [starterTurn];

  const themeBars = useMemo(() => {
    const totals = THEMES.map((th) => {
      const sum = complaints
        .filter((c) => c.themeId === th.id)
        .reduce((acc, c) => acc + c.financialImpactUsd, 0);
      return { theme: th, sum };
    });
    const max = Math.max(1, ...totals.map((x) => x.sum));
    return totals.map((x) => ({
      ...x,
      pct: Math.max(14, Math.round((x.sum / max) * 100)),
    }));
  }, [complaints]);

  const askAgent = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isThinking) return;

    setIsThinking(true);
    setQuestion('');

    try {
      let result = answerQuestionHeuristic(trimmed, complaints, lang);
      try {
        const response = await fetch('/api/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: trimmed, lang, complaints }),
        });
        if (response.ok) {
          const data = await response.json();
          if (!data.fallback && data.answer) {
            result = {
              answer: data.answer,
              citedComplaintIds: Array.isArray(data.citedComplaintIds)
                ? data.citedComplaintIds
                : result.citedComplaintIds,
              mode: 'gemini',
            };
          }
        }
      } catch {
        // Silently fall back to heuristic engine
      }

      const nextTurn: ChatTurn = {
        id: `turn-${Date.now()}`,
        question: trimmed,
        answer: result.answer,
        citedComplaintIds: result.citedComplaintIds,
        mode: result.mode,
      };
      const base = savedTurns.length > 0 ? savedTurns : [starterTurn];
      onSaveTurns([...base, nextTurn]);
    } finally {
      setIsThinking(false);
    }
  };

  useEffect(() => {
    if (externalAskTrigger && externalAskTrigger > 0) {
      askAgent(translations[lang].ask.suggestions[1]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalAskTrigger]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    askAgent(question);
  };

  return (
    <section className="animate-tab-in bg-[#F4F7FF] bg-grain pb-16">
      {/* Bold Poster Header */}
      <div className="relative overflow-hidden border-b-2 border-slate-950 bg-violet-700 text-white">
        <SafeImage
          src={PHOTOS.startupTeam}
          alt={t.ask.title}
          className="absolute inset-0 h-full w-full object-cover duotone-photo opacity-25 mix-blend-multiply"
        />
        <div className="pointer-events-none absolute inset-0 bg-halftone-light opacity-30" />

        <div className="relative mx-auto flex max-w-5xl items-center justify-between gap-6 px-4 py-8 sm:px-6 lg:px-8">
          <div>
            <span className="inline-block -rotate-2 rounded-lg border-2 border-slate-950 bg-[#E8FF00] px-2.5 py-0.5 font-mono-num text-[11px] font-extrabold text-slate-950">
              {t.sampleNotice}
            </span>
            <h1 className="mt-2 font-display text-5xl sm:text-7xl font-extrabold tracking-tighter leading-none">
              <SplitPosterText text={t.ask.title} />
            </h1>
            <p className="mt-2 font-mono-num text-xs sm:text-sm font-bold text-violet-100">
              {t.ask.subtitle}
            </p>
          </div>

          <div className="hidden sm:block h-28 w-24 shrink-0 overflow-hidden clip-arch border-2 border-[#E8FF00] bg-rose-500 rotate-3 sticker-shadow">
            <SafeImage
              src={PHOTOS.leadAnalyst}
              alt={t.ask.title}
              className="h-full w-full object-cover duotone-photo mix-blend-multiply"
            />
          </div>
        </div>
        <ZigzagDivider fill="#09090b" />
        <MarqueeRibbon text={t.hero.marquee} />
      </div>

      <div className="mx-auto max-w-5xl px-4 pt-7 sm:px-6 lg:px-8">
        {/* Quick Prompt Stickers */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-num text-xs font-extrabold uppercase tracking-wider text-slate-700 mr-1">
            {t.ask.suggestionsLabel}
          </span>
          {t.ask.suggestions.map((suggestion, idx) => (
            <button
              key={suggestion}
              type="button"
              data-demo-target={`ask-suggestion-${idx}`}
              disabled={isThinking}
              onClick={() => askAgent(suggestion)}
              className="rounded-xl border-2 border-slate-950 bg-white px-3 py-1.5 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-[#E8FF00] btn-joy disabled:opacity-60"
            >
              {suggestion}
            </button>
          ))}
        </div>

        {/* Prompt Input */}
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t.ask.placeholder}
            className="flex-1 rounded-2xl border-2 border-slate-950 bg-white px-4 py-3 text-sm sm:text-base font-semibold text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-400"
          />
          <MagneticButton
            type="submit"
            disabled={isThinking || !question.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-slate-950 bg-[#FF3366] px-6 py-3 text-sm font-extrabold text-white sticker-shadow disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" />
            <span>{t.ask.sendBtn}</span>
          </MagneticButton>
        </form>

        {/* Thinking Skeleton */}
        {isThinking && (
          <div className="mt-6 rounded-3xl border-2 border-slate-950 bg-white p-5 sticker-shadow animate-fade-up">
            <div className="flex items-center gap-2 text-sm font-extrabold text-violet-700">
              <Sparkles className="h-4 w-4 animate-spin" />
              <span>{t.ask.thinking}</span>
            </div>
            <div className="mt-3 space-y-2">
              <div className="h-3 w-11/12 rounded-full bg-violet-200 animate-skeleton" />
              <div className="h-3 w-8/12 rounded-full bg-rose-200 animate-skeleton" />
            </div>
          </div>
        )}

        {/* Answer Cards */}
        <div className="mt-6 space-y-6">
          {[...turns].reverse().map((turn, idx) => {
            const isLatest = idx === 0 && turn.id !== 'starter-turn';
            const citedComplaints = complaints.filter((c) =>
              turn.citedComplaintIds.includes(c.id)
            );
            const isMoreOpen = Boolean(expandedDetails[turn.id]);

            const firstSentenceMatch = turn.answer.match(/^[^.!?]+[.!?]/);
            const shortHeadlineAnswer = firstSentenceMatch ? firstSentenceMatch[0] : turn.answer;
            const remainingDetail = turn.answer.slice(shortHeadlineAnswer.length).trim();

            return (
              <article
                key={turn.id}
                className="overflow-hidden rounded-[2rem] border-2 border-slate-950 bg-white sticker-shadow animate-fade-up"
              >
                <div className="flex items-center gap-3 border-b-2 border-slate-950 bg-[#E8FF00] px-5 py-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-slate-950 bg-white text-slate-950">
                    <User className="h-4 w-4" />
                  </div>
                  <p className="font-display text-base font-extrabold text-slate-950">
                    {turn.question}
                  </p>
                </div>

                <div className="p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-slate-950 bg-violet-600 text-white">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="flex-1 space-y-3">
                      <p className="text-base sm:text-lg font-extrabold leading-snug text-slate-950">
                        <TypedAnswer text={shortHeadlineAnswer} animate={isLatest} />
                      </p>

                      {/* Mini Visual Bar Graph */}
                      <div className="rounded-2xl border-2 border-slate-950 bg-slate-50 p-3.5">
                        <div className="flex items-center justify-between font-mono-num text-[11px] font-extrabold uppercase text-slate-600 mb-2">
                          <span>{t.ask.visualMatchLabel}</span>
                          <span>{turn.mode === 'gemini' ? t.ask.modeGemini : t.ask.modeHeuristic}</span>
                        </div>
                        <div className="space-y-1.5">
                          {themeBars.map((bar) => {
                            const style = THEME_STYLES[bar.theme.colorKey];
                            return (
                              <div key={bar.theme.id} className="flex items-center gap-2 text-xs">
                                <span className="w-28 truncate font-extrabold text-slate-900">
                                  {bar.theme.shortLabel[lang]}
                                </span>
                                <div className="flex-1 h-2.5 overflow-hidden rounded-full border border-slate-950 bg-white">
                                  <div
                                    className={`h-full ${style.barFill} transition-all duration-500`}
                                    style={{ width: `${bar.pct}%` }}
                                  />
                                </div>
                                <span className="w-14 text-right font-mono-num text-[11px] font-bold text-slate-700">
                                  ${bar.sum.toLocaleString()}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDetails((prev) => ({ ...prev, [turn.id]: !prev[turn.id] }))
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-950 bg-sky-200 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-sky-300"
                      >
                        <span>{isMoreOpen ? t.actions.showLess : t.actions.showMore}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            isMoreOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {isMoreOpen && (
                    <div className="border-t-2 border-slate-100 pt-4 space-y-3 animate-fade-up">
                      {remainingDetail && (
                        <p className="text-xs sm:text-sm font-semibold text-slate-800 bg-violet-50 border border-slate-950 rounded-xl p-3">
                          {remainingDetail}
                        </p>
                      )}

                      {citedComplaints.length > 0 && (
                        <div>
                          <p className="font-mono-num text-xs font-extrabold uppercase text-slate-600 mb-2">
                            {t.ask.citationsLabel}
                          </p>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {citedComplaints.map((c) => (
                              <div key={c.id} className="flex items-start gap-2.5">
                                <div className="relative shrink-0">
                                  <SafeImage
                                    src={PHOTOS.frustratedLaptop}
                                    alt={c.id}
                                    className="h-9 w-9 rounded-full object-cover border-2 border-slate-950 duotone-photo"
                                  />
                                  <span className="absolute -bottom-1 -right-1 text-xs leading-none">
                                    {SEVERITY_EMOJI[c.severity]}
                                  </span>
                                </div>
                                <div className="flex-1 rounded-2xl rounded-tl-sm border-2 border-slate-950 bg-slate-50 p-3">
                                  <p className="text-xs italic text-slate-800">“{c.quote}”</p>
                                  <button
                                    type="button"
                                    onClick={() => onJumpToComplaint(c.id)}
                                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-extrabold text-violet-700 hover:text-rose-600"
                                  >
                                    <span>{c.id}</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
