import { useMemo, useState } from 'react';
import {
  ChevronDown,
  Cpu,
  Globe,
  MessageSquareWarning,
  Play,
  SlidersHorizontal,
  Sparkles,
  Tag,
} from 'lucide-react';
import { EvaluationSample, PHOTOS, THEMES, ThemeId } from '../data/complaints.ts';
import { Language, translations } from '../i18n/translations.ts';
import { classifyNarrativeHeuristic } from '../utils/heuristicEngine.ts';
import { THEME_STYLES } from '../utils/themeColors.ts';
import { AnimatedCounter } from './AnimatedCounter.tsx';
import { MagneticButton, SplitPosterText, ZigzagDivider } from './AvantGardeArt.tsx';
import { SafeImage } from './SafeImage.tsx';

interface EvaluationViewProps {
  lang: Language;
  samples: EvaluationSample[];
  onUpdateSamples: (next: EvaluationSample[]) => void;
}

const LIMITATION_ICONS = [SlidersHorizontal, Globe, Tag, MessageSquareWarning, Cpu];

export function EvaluationView({
  lang,
  samples,
  onUpdateSamples,
}: EvaluationViewProps) {
  const t = translations[lang];
  const [isSweeping, setIsSweeping] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const metrics = useMemo(() => {
    const total = samples.length;
    const matches = samples.filter((s) => s.humanLabel === s.agentLabel).length;
    const accuracy = total > 0 ? (matches / total) * 100 : 0;
    const avgConfidence =
      total > 0
        ? (samples.reduce((sum, s) => sum + s.confidence, 0) / total) * 100
        : 0;

    return { total, matches, accuracy, avgConfidence };
  }, [samples]);

  const themeBreakdown = useMemo(() => {
    return THEMES.map((theme) => {
      const group = samples.filter((s) => s.humanLabel === theme.id);
      const groupMatches = group.filter((s) => s.humanLabel === s.agentLabel).length;
      const pct = group.length > 0 ? Math.round((groupMatches / group.length) * 100) : 100;
      return {
        theme,
        total: group.length,
        matches: groupMatches,
        pct,
      };
    });
  }, [samples]);

  const handleHumanLabelChange = (sampleId: string, nextLabel: ThemeId) => {
    onUpdateSamples(
      samples.map((s) => (s.sampleId === sampleId ? { ...s, humanLabel: nextLabel } : s))
    );
  };

  const handleRerunSweep = () => {
    if (isSweeping) return;
    setIsSweeping(true);

    window.setTimeout(() => {
      const updated = samples.map((s) => {
        const res = classifyNarrativeHeuristic(s.snippet, '');
        return {
          ...s,
          agentLabel: res.themeId,
          confidence: Number(res.confidence.toFixed(2)),
        };
      });
      onUpdateSamples(updated);
      setIsSweeping(false);
    }, 550);
  };

  // Giant SVG accuracy ring
  const ringRadius = 86;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - metrics.accuracy / 100);

  return (
    <section className="animate-tab-in bg-[#F5FFFB] bg-grain pb-16">
      {/* Bold Poster Header */}
      <div className="relative overflow-hidden border-b-2 border-slate-950 bg-emerald-400 text-slate-950">
        <SafeImage
          src={PHOTOS.analyticsReview}
          alt={t.evaluation.title}
          className="absolute inset-0 h-full w-full object-cover duotone-photo opacity-20 mix-blend-multiply"
        />
        <div className="pointer-events-none absolute inset-0 bg-halftone opacity-25" />

        <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-8 sm:flex-row sm:items-end sm:px-6 lg:px-8">
          <div>
            <span className="inline-block -rotate-2 rounded-lg border-2 border-slate-950 bg-[#E8FF00] px-2.5 py-0.5 font-mono-num text-[11px] font-extrabold text-slate-950">
              {t.sampleNotice}
            </span>
            <h1 className="mt-2 font-display text-5xl sm:text-7xl font-extrabold tracking-tighter leading-none">
              <SplitPosterText text={t.evaluation.title} />
            </h1>
            <p className="mt-2 font-mono-num text-xs sm:text-sm font-extrabold text-slate-900">
              {t.evaluation.subtitle}
            </p>
          </div>

          <MagneticButton
            onClick={handleRerunSweep}
            disabled={isSweeping}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-950 bg-white px-5 py-3 text-sm font-extrabold text-slate-950 sticker-shadow disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {isSweeping ? (
              <Sparkles className="h-4 w-4 text-violet-600 animate-spin" />
            ) : (
              <Play className="h-4 w-4 text-rose-500 fill-current" />
            )}
            <span>{isSweeping ? t.evaluation.runningBtn : t.evaluation.rerunBtn}</span>
          </MagneticButton>
        </div>
        <ZigzagDivider fill="#F5FFFB" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* GIANT ACCURACY RING + PER-THEME BARS + LIMITATION STICKERS */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-[2.5rem] border-2 border-slate-950 bg-[#E8FF00] p-7 sticker-shadow card-3d">
            <div className="relative flex items-center justify-center">
              <svg width="220" height="220" viewBox="0 0 220 220" className="-rotate-90">
                <defs>
                  <linearGradient id="evalRingGrad" x1="0" y1="0" x2="220" y2="220" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FF3366" />
                    <stop offset="50%" stopColor="#7C3AED" />
                    <stop offset="100%" stopColor="#0EA5E9" />
                  </linearGradient>
                </defs>
                <circle
                  cx="110"
                  cy="110"
                  r={ringRadius}
                  fill="#FFFFFF"
                  stroke="#09090b"
                  strokeWidth="18"
                  strokeOpacity="0.12"
                />
                <circle
                  cx="110"
                  cy="110"
                  r={ringRadius}
                  fill="none"
                  stroke="url(#evalRingGrad)"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute flex flex-col items-center text-center">
                <span className="font-mono-num text-5xl sm:text-6xl font-extrabold tracking-tighter text-slate-950">
                  <AnimatedCounter value={metrics.accuracy} decimals={0} suffix="%" />
                </span>
                <span className="text-xs font-extrabold uppercase tracking-widest text-slate-700">
                  {t.evaluation.accuracyLabel}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <div className="rounded-2xl border-2 border-slate-950 bg-white px-4 py-2 text-center">
                <div className="font-mono-num text-2xl font-extrabold text-slate-950">
                  {metrics.matches}/{metrics.total}
                </div>
                <div className="text-[10px] font-extrabold uppercase text-slate-600">
                  {t.evaluation.matchesLabel}
                </div>
              </div>
              <div className="rounded-2xl border-2 border-slate-950 bg-violet-600 px-4 py-2 text-center text-white">
                <div className="font-mono-num text-2xl font-extrabold">
                  {metrics.avgConfidence.toFixed(0)}%
                </div>
                <div className="text-[10px] font-extrabold uppercase text-violet-100">
                  {t.evaluation.avgConfidenceLabel}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-5">
            <div className="rounded-[2rem] border-2 border-slate-950 bg-white p-6 sticker-shadow">
              <h2 className="font-display text-xl font-extrabold text-slate-950">
                {t.evaluation.themeAgreementHeading}
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {themeBreakdown.map((entry) => {
                  const style = THEME_STYLES[entry.theme.colorKey];
                  return (
                    <div key={entry.theme.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span className={style.accentText}>{entry.theme.shortLabel[lang]}</span>
                        <span className="font-mono-num text-slate-950">
                          {entry.matches}/{entry.total} · {entry.pct}%
                        </span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full border border-slate-950 bg-slate-100">
                        <div
                          className={`h-full ${style.barFill} transition-all duration-500`}
                          style={{ width: `${entry.pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5 Icon Stickers for Scope Limits */}
            <div className="rounded-[2rem] border-2 border-slate-950 bg-rose-100 p-5 sticker-shadow">
              <span className="font-mono-num text-xs font-extrabold uppercase tracking-wider text-slate-950">
                {t.evaluation.limitationsTitle}
              </span>
              <div className="mt-3 flex flex-wrap gap-2">
                {t.evaluation.limitations.map((label, idx) => {
                  const ChipIcon = LIMITATION_ICONS[idx % LIMITATION_ICONS.length];
                  return (
                    <span
                      key={label}
                      className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-950 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-950"
                    >
                      <ChipIcon className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                      <span>{label}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ✅ / ❌ VISUAL ICON GRID (Details inside Tap-to-Reveal drawer) */}
        <div className="mt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              {t.evaluation.matchesLabel} ({metrics.matches}/{metrics.total})
            </h2>
            <p className="font-mono-num text-xs font-bold text-slate-600">
              {t.evaluation.auditHint}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {samples.map((sample) => {
              const isMatch = sample.humanLabel === sample.agentLabel;
              const agentTheme = THEMES.find((th) => th.id === sample.agentLabel) ?? THEMES[0];
              const agentStyle = THEME_STYLES[agentTheme.colorKey];
              const confPct = Math.round(sample.confidence * 100);
              const isRevealed = Boolean(revealedIds[sample.sampleId]);

              return (
                <article
                  key={sample.sampleId}
                  className={`flex flex-col justify-between rounded-3xl border-2 border-slate-950 p-4 card-3d ${
                    isMatch ? 'bg-white' : 'bg-rose-50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg border border-slate-950 bg-[#E8FF00] px-2 py-0.5 font-mono-num text-xs font-extrabold text-slate-950">
                        {sample.sampleId}
                      </span>
                      <span
                        title={isMatch ? t.evaluation.matchText : t.evaluation.mismatchText}
                        aria-label={isMatch ? t.evaluation.matchText : t.evaluation.mismatchText}
                        className="text-3xl leading-none"
                      >
                        {isMatch ? '✅' : '❌'}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2">
                      <div>
                        <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                          {t.evaluation.tableHeaders.human}
                        </span>
                        <select
                          value={sample.humanLabel}
                          onChange={(e) =>
                            handleHumanLabelChange(sample.sampleId, e.target.value as ThemeId)
                          }
                          aria-label={`Human label for ${sample.sampleId}`}
                          className="mt-0.5 w-full rounded-xl border-2 border-slate-950 bg-white px-2 py-1 text-xs font-extrabold text-slate-950"
                        >
                          {THEMES.map((th) => (
                            <option key={th.id} value={th.id}>
                              {th.shortLabel[lang]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[10px] font-extrabold uppercase text-slate-500">
                          {t.evaluation.tableHeaders.agent}
                        </span>
                        <span className={`font-extrabold ${agentStyle.accentText}`}>
                          {agentTheme.shortLabel[lang]}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full border border-slate-950 bg-slate-100">
                          <div
                            className="h-full bg-violet-600"
                            style={{ width: `${confPct}%` }}
                          />
                        </div>
                        <span className="font-mono-num text-[11px] font-extrabold text-slate-700">
                          {confPct}%
                        </span>
                      </div>
                    </div>

                    {isRevealed && (
                      <div className="mt-3 rounded-xl border border-slate-950 bg-slate-50 p-2.5 text-[11px] italic text-slate-800 animate-fade-up">
                        “{sample.snippet}”
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setRevealedIds((prev) => ({
                        ...prev,
                        [sample.sampleId]: !prev[sample.sampleId],
                      }))
                    }
                    className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-xl border border-slate-950 bg-slate-100 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-[#E8FF00]"
                  >
                    <span>{isRevealed ? t.actions.showLess : t.actions.showMore}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${
                        isRevealed ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
