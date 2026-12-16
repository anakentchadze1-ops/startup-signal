import { CSSProperties, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  PartyPopper,
  RotateCcw,
  Star,
  X,
} from 'lucide-react';
import {
  Q1_OPTIONS,
  Q2_OPTIONS,
  Q3_EMOJIS,
  Q4_OPTIONS,
  Q6_OPTIONS,
} from '../data/surveyMeta.ts';
import { Language, translations } from '../i18n/translations.ts';
import {
  Q1OptionId,
  Q2OptionId,
  Q4OptionId,
  Q6OptionId,
  SurveyResponse,
} from '../utils/teamStorage.ts';
import { MagneticButton, SplitPosterText } from './AvantGardeArt.tsx';

interface SurveyOverlayProps {
  isOpen: boolean;
  lang: Language;
  onLangChange: (lang: Language) => void;
  alreadySubmitted: boolean;
  hasTeamWorkspace: boolean;
  onClose: () => void;
  onSubmitResponse: (response: SurveyResponse) => void;
  onOpenResults: () => void;
}

const TOTAL_STEPS = 7;

const CONFETTI_PIECES = Array.from({ length: 34 }, (_, i) => {
  const colors = ['#FF3366', '#E8FF00', '#10B981', '#0EA5E9', '#7C3AED', '#FB923C'];
  const left = 3 + ((i * 29) % 94);
  const txEnd = (i % 2 === 0 ? 1 : -1) * (20 + ((i * 13) % 70));
  const rot = (i % 2 === 0 ? 1 : -1) * (300 + ((i * 42) % 360));
  const dur = 1.6 + (i % 5) * 0.25;
  const delay = (i % 6) * 0.08;
  return {
    id: i,
    color: colors[i % colors.length],
    style: {
      left: `${left}%`,
      animationDelay: `${delay}s`,
      '--tx-start': '0px',
      '--tx-end': `${txEnd}px`,
      '--rot': `${rot}deg`,
      '--dur': `${dur}s`,
    } as CSSProperties,
  };
});

export function SurveyOverlay({
  isOpen,
  lang,
  onLangChange,
  alreadySubmitted,
  hasTeamWorkspace,
  onClose,
  onSubmitResponse,
  onOpenResults,
}: SurveyOverlayProps) {
  const t = translations[lang];

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [shakeCount, setShakeCount] = useState(0);
  const [hintMsg, setHintMsg] = useState('');

  // Answers stored strictly as language-neutral IDs
  const [q1, setQ1] = useState<Q1OptionId | null>(null);
  const [q2, setQ2] = useState<Q2OptionId[]>([]);
  const [q3, setQ3] = useState<1 | 2 | 3 | 4 | 5 | null>(null);
  const [q4, setQ4] = useState<Q4OptionId | null>(null);
  const [q5, setQ5] = useState<1 | 2 | 3 | 4 | 5 | null>(null);
  const [q6, setQ6] = useState<Q6OptionId | null>(null);
  const [q7, setQ7] = useState('');

  const [completedResponse, setCompletedResponse] = useState<SurveyResponse | null>(null);
  const [overrideAlready, setOverrideAlready] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setDirection('next');
    setHintMsg('');
    setShakeCount(0);
    setQ1(null);
    setQ2([]);
    setQ3(null);
    setQ4(null);
    setQ5(null);
    setQ6(null);
    setQ7('');
    setCompletedResponse(null);
    setOverrideAlready(false);
  }, [isOpen]);

  if (!isOpen) return null;

  const triggerShake = (msg: string) => {
    setHintMsg(msg);
    setShakeCount((n) => n + 1);
  };

  const isCurrentValid = (): boolean => {
    if (step === 1) return q1 !== null;
    if (step === 2) return q2.length >= 1 && q2.length <= 3;
    if (step === 3) return q3 !== null;
    if (step === 4) return q4 !== null;
    if (step === 5) return q5 !== null;
    if (step === 6) return q6 !== null;
    return true; // Q7 is optional
  };

  const handleNext = () => {
    if (!isCurrentValid()) {
      triggerShake(t.survey.requiredHint);
      return;
    }

    setHintMsg('');
    if (step < TOTAL_STEPS) {
      setDirection('next');
      setStep((s) => s + 1);
      return;
    }

    if (!q1 || !q3 || !q4 || !q5 || !q6) return;
    const response: SurveyResponse = {
      id: `SRV-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      q1,
      q2,
      q3,
      q4,
      q5,
      q6,
      q7: q7.trim(),
    };
    onSubmitResponse(response);
    setCompletedResponse(response);
  };

  const handleBack = () => {
    setHintMsg('');
    if (step > 1) {
      setDirection('prev');
      setStep((s) => s - 1);
    }
  };

  const toggleQ2 = (id: Q2OptionId) => {
    setHintMsg('');
    if (q2.includes(id)) {
      setQ2(q2.filter((item) => item !== id));
      return;
    }
    if (q2.length >= 3) {
      triggerShake(t.survey.maxThreeHint);
      return;
    }
    setQ2([...q2, id]);
  };

  const showAlreadyScreen = alreadySubmitted && !overrideAlready && !completedResponse;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.survey.title}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#FAF9FF] bg-grain"
    >
      {/* Morphing Ambient Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-20 -left-20 h-80 w-80 rounded-full bg-rose-400/30 blur-3xl animate-blob-1"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-0 h-96 w-96 rounded-full bg-violet-500/25 blur-3xl animate-blob-2"
      />

      {/* Top Sticky Survey Bar */}
      <header className="sticky top-0 z-20 border-b-2 border-slate-950 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="rounded-xl border-2 border-slate-950 bg-[#E8FF00] px-3 py-1 font-display text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-950 -rotate-2">
              {t.survey.title}
            </span>
            {!showAlreadyScreen && !completedResponse && (
              <span className="font-mono-num text-sm font-extrabold text-slate-950">
                {step} / {TOTAL_STEPS}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-xl border-2 border-slate-950 bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => onLangChange('en')}
                className={`px-2 py-0.5 text-xs font-extrabold rounded-lg ${
                  lang === 'en' ? 'bg-slate-950 text-[#E8FF00]' : 'text-slate-700'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLangChange('ka')}
                className={`px-2 py-0.5 text-xs font-extrabold rounded-lg ${
                  lang === 'ka' ? 'bg-slate-950 text-[#E8FF00]' : 'text-slate-700'
                }`}
              >
                KA
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.actions.close}
              className="rounded-xl border-2 border-slate-950 bg-white p-1.5 text-slate-950 hover:bg-rose-500 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Animated Progress Bar */}
        {!showAlreadyScreen && !completedResponse && (
          <div className="h-2.5 w-full bg-slate-200 border-t border-slate-950">
            <div
              className="h-full bg-gradient-to-r from-[#FF3366] via-violet-600 to-[#E8FF00] transition-all duration-300 ease-out"
              style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
            />
          </div>
        )}
      </header>

      {/* Main Centered Survey Canvas */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        {showAlreadyScreen ? (
          /* Already Submitted Screen */
          <div className="w-full max-w-lg rounded-[2.5rem] border-2 border-slate-950 bg-white p-8 text-center sticker-shadow animate-modal-spring">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-slate-950 bg-emerald-300 text-4xl sticker-shadow -rotate-3">
              ✅
            </div>
            <h2 className="mt-5 font-display text-4xl sm:text-5xl font-extrabold tracking-tighter text-slate-950">
              {t.survey.alreadyTitle}
            </h2>
            <p className="mt-2 font-mono-num text-sm font-bold text-slate-700">
              {t.survey.alreadySubtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              {hasTeamWorkspace && (
                <MagneticButton
                  onClick={() => {
                    onClose();
                    onOpenResults();
                  }}
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-950 bg-[#E8FF00] px-5 py-3 text-sm font-extrabold text-slate-950 sticker-shadow"
                >
                  <BarChart3 className="h-4 w-4" />
                  <span>{t.survey.viewResultsBtn}</span>
                </MagneticButton>
              )}

              <button
                type="button"
                onClick={onClose}
                className="rounded-2xl border-2 border-slate-950 bg-slate-950 px-5 py-3 text-sm font-extrabold text-white hover:bg-violet-700"
              >
                {t.survey.doneCloseBtn}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setOverrideAlready(true)}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-500 hover:text-violet-700 underline underline-offset-4"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.survey.submitAnotherBtn}</span>
            </button>
          </div>
        ) : completedResponse ? (
          /* Final Celebration Screen with Confetti & Icon-Only Recap */
          <div className="relative w-full max-w-2xl overflow-hidden rounded-[2.5rem] border-2 border-slate-950 bg-white p-7 sm:p-10 text-center sticker-shadow animate-modal-spring">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-80 overflow-hidden"
            >
              {CONFETTI_PIECES.map((piece) => (
                <span
                  key={piece.id}
                  style={{ ...piece.style, backgroundColor: piece.color }}
                  className="absolute top-2 h-3.5 w-2.5 rounded-sm animate-confetti"
                />
              ))}
            </div>

            <div className="relative z-10">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-slate-950 bg-[#E8FF00] text-slate-950 sticker-shadow rotate-3">
                <PartyPopper className="h-10 w-10" />
              </div>

              <h2 className="mt-4 font-display text-4xl sm:text-6xl font-extrabold tracking-tighter text-slate-950">
                <SplitPosterText text={t.survey.doneTitle} />
              </h2>
              <p className="mt-1 font-mono-num text-xs font-extrabold uppercase tracking-wider text-violet-700">
                {t.survey.doneSubtitle}
              </p>

              {/* Colorful Icon-Only Recap */}
              <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-7">
                {/* Q1 */}
                <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-slate-950 bg-rose-100 p-3">
                  <span className="text-3xl leading-none">
                    {Q1_OPTIONS.find((o) => o.id === completedResponse.q1)?.emoji}
                  </span>
                  <span className="mt-1.5 font-mono-num text-[10px] font-extrabold text-slate-600">
                    01
                  </span>
                </div>

                {/* Q2 */}
                <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-slate-950 bg-amber-100 p-3">
                  <div className="flex flex-wrap items-center justify-center gap-0.5 text-xl leading-none">
                    {completedResponse.q2.map((id) => (
                      <span key={id}>{Q2_OPTIONS.find((o) => o.id === id)?.emoji}</span>
                    ))}
                  </div>
                  <span className="mt-1.5 font-mono-num text-[10px] font-extrabold text-slate-600">
                    02
                  </span>
                </div>

                {/* Q3 */}
                <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-slate-950 bg-sky-100 p-3">
                  <span className="text-3xl leading-none">
                    {Q3_EMOJIS[completedResponse.q3]}
                  </span>
                  <span className="mt-1.5 font-mono-num text-[10px] font-extrabold text-slate-600">
                    {completedResponse.q3}/5
                  </span>
                </div>

                {/* Q4 */}
                <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-slate-950 bg-violet-100 p-3">
                  <span className="text-3xl leading-none">
                    {Q4_OPTIONS.find((o) => o.id === completedResponse.q4)?.emoji}
                  </span>
                  <span className="mt-1.5 font-mono-num text-[10px] font-extrabold text-slate-600">
                    04
                  </span>
                </div>

                {/* Q5 */}
                <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-slate-950 bg-[#E8FF00] p-3">
                  <span className="text-2xl leading-none">⭐{completedResponse.q5}</span>
                  <span className="mt-1.5 font-mono-num text-[10px] font-extrabold text-slate-700">
                    05
                  </span>
                </div>

                {/* Q6 */}
                <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-slate-950 bg-emerald-100 p-3">
                  <span className="text-3xl leading-none">
                    {Q6_OPTIONS.find((o) => o.id === completedResponse.q6)?.emoji}
                  </span>
                  <span className="mt-1.5 font-mono-num text-[10px] font-extrabold text-slate-600">
                    06
                  </span>
                </div>

                {/* Q7 */}
                <div className="col-span-3 sm:col-span-1 flex flex-col items-center justify-center rounded-2xl border-2 border-slate-950 bg-slate-100 p-3">
                  <span className="text-3xl leading-none">
                    {completedResponse.q7 ? '📝' : '✨'}
                  </span>
                  <span className="mt-1.5 font-mono-num text-[10px] font-extrabold text-slate-600">
                    07
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {hasTeamWorkspace && (
                  <MagneticButton
                    onClick={() => {
                      onClose();
                      onOpenResults();
                    }}
                    className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-950 bg-[#E8FF00] px-6 py-3.5 text-sm font-extrabold text-slate-950 sticker-shadow"
                  >
                    <BarChart3 className="h-4 w-4" />
                    <span>{t.survey.viewResultsBtn}</span>
                  </MagneticButton>
                )}

                <MagneticButton
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-950 bg-slate-950 px-6 py-3.5 text-sm font-extrabold text-white sticker-shadow"
                >
                  <span>{t.survey.doneCloseBtn}</span>
                </MagneticButton>
              </div>
            </div>
          </div>
        ) : (
          /* Active Question Card (One Question Per Screen) */
          <div
            key={`${step}-${shakeCount}`}
            className={`w-full max-w-2xl rounded-[2.5rem] border-2 border-slate-950 bg-white p-6 sm:p-10 sticker-shadow ${
              shakeCount > 0 && hintMsg
                ? 'animate-shake'
                : direction === 'next'
                ? 'animate-slide-next'
                : 'animate-slide-prev'
            }`}
          >
            {/* Question Header */}
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-xl border-2 border-slate-950 bg-violet-600 px-3 py-1 font-mono-num text-xs font-extrabold text-white">
                0{step}
              </span>
              {step === 2 && (
                <span className="rounded-xl border-2 border-slate-950 bg-[#E8FF00] px-3 py-1 font-mono-num text-xs font-extrabold text-slate-950">
                  {t.survey.questions.q2.hint} ({q2.length}/3)
                </span>
              )}
              {step === 7 && (
                <span className="rounded-xl border-2 border-slate-950 bg-emerald-200 px-3 py-1 font-mono-num text-xs font-extrabold text-slate-950">
                  {t.survey.optionalBadge}
                </span>
              )}
            </div>

            <h2 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 text-balance">
              {step === 1 && t.survey.questions.q1.prompt}
              {step === 2 && t.survey.questions.q2.prompt}
              {step === 3 && t.survey.questions.q3.prompt}
              {step === 4 && t.survey.questions.q4.prompt}
              {step === 5 && t.survey.questions.q5.prompt}
              {step === 6 && t.survey.questions.q6.prompt}
              {step === 7 && t.survey.questions.q7.prompt}
            </h2>

            {/* Question Controls */}
            <div className="mt-6">
              {step === 1 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {Q1_OPTIONS.map((opt) => {
                    const selected = q1 === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setQ1(opt.id);
                          setHintMsg('');
                        }}
                        className={`group flex items-center gap-3.5 rounded-2xl border-2 border-slate-950 p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-[5px_5px_0px_#7C3AED] ${
                          selected
                            ? `${opt.bg} sticker-shadow scale-[1.02]`
                            : 'bg-[#FAF9FF] text-slate-950'
                        }`}
                      >
                        <span className="text-3xl leading-none transition-transform duration-200 group-hover:scale-125">
                          {opt.emoji}
                        </span>
                        <span className="font-display text-base font-extrabold">
                          {t.survey.questions.q1.options[opt.id]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {step === 2 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {Q2_OPTIONS.map((opt) => {
                    const selected = q2.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleQ2(opt.id)}
                        className={`group flex items-center justify-between gap-3 rounded-2xl border-2 border-slate-950 p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-[5px_5px_0px_#FF3366] ${
                          selected
                            ? `${opt.color} sticker-shadow scale-[1.02]`
                            : 'bg-[#FAF9FF] text-slate-950'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl leading-none transition-transform duration-200 group-hover:scale-125">
                            {opt.emoji}
                          </span>
                          <span className="font-display text-sm sm:text-base font-extrabold leading-snug">
                            {t.survey.questions.q2.options[opt.id]}
                          </span>
                        </div>
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 border-slate-950 ${
                            selected ? 'bg-slate-950 text-[#E8FF00]' : 'bg-white'
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {step === 3 && (
                <div className="grid grid-cols-5 gap-2 sm:gap-3 pt-2">
                  {([1, 2, 3, 4, 5] as const).map((score) => {
                    const lit = q3 !== null && score <= q3;
                    const exact = q3 === score;
                    return (
                      <button
                        key={score}
                        type="button"
                        onClick={() => {
                          setQ3(score);
                          setHintMsg('');
                        }}
                        style={{ transitionDelay: lit ? `${(score - 1) * 35}ms` : '0ms' }}
                        className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-slate-950 py-5 transition-all duration-200 hover:-translate-y-1.5 ${
                          lit
                            ? 'bg-[#E8FF00] text-slate-950 sticker-shadow shadow-[0_0_24px_rgba(232,255,0,0.65)]'
                            : 'bg-[#FAF9FF] text-slate-500 opacity-75 hover:opacity-100'
                        } ${exact ? 'scale-105' : ''}`}
                      >
                        <span className="text-3xl sm:text-4xl leading-none">
                          {Q3_EMOJIS[score]}
                        </span>
                        <span className="font-mono-num text-sm font-extrabold">{score}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {step === 4 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {Q4_OPTIONS.map((opt) => {
                    const selected = q4 === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setQ4(opt.id);
                          setHintMsg('');
                        }}
                        className={`group flex items-center gap-3.5 rounded-2xl border-2 border-slate-950 p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-[5px_5px_0px_#0EA5E9] ${
                          selected
                            ? `${opt.color} sticker-shadow scale-[1.02]`
                            : 'bg-[#FAF9FF] text-slate-950'
                        }`}
                      >
                        <span className="text-3xl leading-none transition-transform duration-200 group-hover:scale-125">
                          {opt.emoji}
                        </span>
                        <span className="font-display text-base font-extrabold">
                          {t.survey.questions.q4.options[opt.id]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {step === 5 && (
                <div className="grid grid-cols-5 gap-2 sm:gap-3 pt-2">
                  {([1, 2, 3, 4, 5] as const).map((score) => {
                    const lit = q5 !== null && score <= q5;
                    const exact = q5 === score;
                    return (
                      <button
                        key={score}
                        type="button"
                        onClick={() => {
                          setQ5(score);
                          setHintMsg('');
                        }}
                        style={{ transitionDelay: lit ? `${(score - 1) * 40}ms` : '0ms' }}
                        className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-slate-950 py-5 transition-all duration-200 hover:-translate-y-1.5 ${
                          lit
                            ? 'bg-gradient-to-b from-[#E8FF00] to-amber-300 text-slate-950 sticker-shadow shadow-[0_0_24px_rgba(250,204,21,0.7)]'
                            : 'bg-[#FAF9FF] text-slate-400 hover:text-amber-500'
                        } ${exact ? 'scale-105' : ''}`}
                      >
                        <Star
                          className={`h-8 w-8 sm:h-10 sm:w-10 transition-transform ${
                            lit ? 'fill-amber-500 text-slate-950 scale-110' : 'text-slate-400'
                          }`}
                        />
                        <span className="font-mono-num text-sm font-extrabold text-slate-950">
                          {score}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {step === 6 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {Q6_OPTIONS.map((opt) => {
                    const selected = q6 === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setQ6(opt.id);
                          setHintMsg('');
                        }}
                        className={`group flex flex-col items-center justify-center gap-2.5 rounded-3xl border-2 border-slate-950 p-6 text-center transition-all duration-200 hover:-translate-y-1 hover:shadow-[5px_5px_0px_#7C3AED] ${
                          selected
                            ? `${opt.color} sticker-shadow scale-[1.03]`
                            : 'bg-[#FAF9FF] text-slate-950'
                        }`}
                      >
                        <span className="text-4xl leading-none transition-transform duration-200 group-hover:scale-125">
                          {opt.emoji}
                        </span>
                        <span className="font-display text-base font-extrabold">
                          {t.survey.questions.q6.options[opt.id]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {step === 7 && (
                <textarea
                  rows={4}
                  value={q7}
                  onChange={(e) => setQ7(e.target.value)}
                  placeholder={t.survey.textareaPlaceholder}
                  className="w-full rounded-3xl border-2 border-slate-950 bg-[#FAF9FF] p-5 text-base font-semibold text-slate-950 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-300"
                />
              )}
            </div>

            {hintMsg && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-xl border-2 border-slate-950 bg-rose-100 px-3.5 py-2 text-xs font-extrabold text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{hintMsg}</span>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="mt-8 flex items-center justify-between gap-3 border-t-2 border-slate-100 pt-5">
              <button
                type="button"
                onClick={handleBack}
                disabled={step === 1}
                className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-950 bg-white px-5 py-3 text-sm font-extrabold text-slate-950 hover:bg-slate-100 disabled:opacity-35"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{t.survey.back}</span>
              </button>

              <MagneticButton
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-950 bg-[#FF3366] px-7 py-3 text-sm sm:text-base font-extrabold text-white sticker-shadow hover:bg-violet-600"
              >
                <span>{step === TOTAL_STEPS ? t.survey.finish : t.survey.next}</span>
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
