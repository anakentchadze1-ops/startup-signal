import { useMemo } from 'react';
import { ClipboardCheck, Download, MessageSquarePlus, Sparkles } from 'lucide-react';
import {
  Q1_OPTIONS,
  Q2_OPTIONS,
  Q3_EMOJIS,
  Q4_OPTIONS,
  Q6_OPTIONS,
} from '../data/surveyMeta.ts';
import { Language, translations } from '../i18n/translations.ts';
import { SurveyResponse } from '../utils/teamStorage.ts';
import { AnimatedCounter } from './AnimatedCounter.tsx';
import { MagneticButton, SplitPosterText, ZigzagDivider } from './AvantGardeArt.tsx';

interface SurveyResultsViewProps {
  lang: Language;
  responses: SurveyResponse[];
  onTakeSurvey: () => void;
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function SurveyResultsView({
  lang,
  responses,
  onTakeSurvey,
}: SurveyResultsViewProps) {
  const t = translations[lang];
  const total = responses.length;

  const stats = useMemo(() => {
    const q1Counts = Q1_OPTIONS.map((opt) => ({
      ...opt,
      count: responses.filter((r) => r.q1 === opt.id).length,
    }));

    const q2Counts = Q2_OPTIONS.map((opt) => ({
      ...opt,
      count: responses.filter((r) => r.q2.includes(opt.id)).length,
    }));

    const q3Dist = ([1, 2, 3, 4, 5] as const).map((score) => ({
      score,
      emoji: Q3_EMOJIS[score],
      count: responses.filter((r) => r.q3 === score).length,
    }));
    const q3Avg =
      total > 0 ? responses.reduce((sum, r) => sum + r.q3, 0) / total : 0;

    const q4Counts = Q4_OPTIONS.map((opt) => ({
      ...opt,
      count: responses.filter((r) => r.q4 === opt.id).length,
    }));

    const q5Dist = ([1, 2, 3, 4, 5] as const).map((score) => ({
      score,
      count: responses.filter((r) => r.q5 === score).length,
    }));
    const q5Avg =
      total > 0 ? responses.reduce((sum, r) => sum + r.q5, 0) / total : 0;

    const q6Counts = Q6_OPTIONS.map((opt) => ({
      ...opt,
      count: responses.filter((r) => r.q6 === opt.id).length,
    }));

    const notes = responses
      .filter((r) => r.q7 && r.q7.trim().length > 0)
      .map((r) => ({
        id: r.id,
        submittedAt: r.submittedAt,
        text: r.q7.trim(),
      }))
      .reverse();

    return {
      q1Counts,
      q2Counts,
      q3Dist,
      q3Avg,
      q4Counts,
      q5Dist,
      q5Avg,
      q6Counts,
      notes,
    };
  }, [responses, total]);

  const handleDownloadCsv = () => {
    const header = [
      'id',
      'submitted_at',
      'q1_complaint_history',
      'q2_frustrations',
      'q3_clarity_1_5',
      'q4_top_feature',
      'q5_usefulness_1_5',
      'q6_recommend',
      'q7_improvement',
    ];
    const rows = responses.map((r) => [
      escapeCsvCell(r.id),
      escapeCsvCell(r.submittedAt),
      escapeCsvCell(r.q1),
      escapeCsvCell(r.q2.join(';')),
      escapeCsvCell(r.q3),
      escapeCsvCell(r.q4),
      escapeCsvCell(r.q5),
      escapeCsvCell(r.q6),
      escapeCsvCell(r.q7),
    ]);
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `survey-results-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const ringCirc = 2 * Math.PI * 38;
  const q3Offset = ringCirc * (1 - stats.q3Avg / 5);
  const q5Offset = ringCirc * (1 - stats.q5Avg / 5);

  return (
    <section className="animate-tab-in bg-[#FAF9FF] bg-grain pb-16">
      {/* Editorial Poster Banner */}
      <div className="relative overflow-hidden border-b-2 border-slate-950 bg-violet-700 text-white">
        <div className="pointer-events-none absolute inset-0 bg-halftone-light opacity-25" />
        <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-8 sm:flex-row sm:items-end sm:px-6 lg:px-8">
          <div>
            <span className="inline-block -rotate-2 rounded-lg border-2 border-slate-950 bg-[#E8FF00] px-2.5 py-0.5 font-mono-num text-[11px] font-extrabold text-slate-950">
              {t.survey.title}
            </span>
            <h1 className="mt-2 font-display text-4xl sm:text-6xl font-extrabold tracking-tighter leading-none">
              <SplitPosterText text={t.survey.results.title} />
            </h1>
            <p className="mt-2 font-mono-num text-xs sm:text-sm font-bold text-violet-100">
              {t.survey.results.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <MagneticButton
              onClick={onTakeSurvey}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-950 bg-[#E8FF00] px-4 py-2.5 text-sm font-extrabold text-slate-950 sticker-shadow whitespace-nowrap shrink-0"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>{t.survey.results.takeSurveyBtn}</span>
            </MagneticButton>

            <MagneticButton
              onClick={handleDownloadCsv}
              disabled={total === 0}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-950 bg-emerald-300 px-4 py-2.5 text-sm font-extrabold text-slate-950 sticker-shadow disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4" />
              <span>{t.survey.results.downloadCsv}</span>
            </MagneticButton>
          </div>
        </div>
        <ZigzagDivider fill="#FAF9FF" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-8">
        {/* Total Responses + Avg Score Rings */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="flex flex-col items-center justify-center rounded-[2rem] border-2 border-slate-950 bg-[#E8FF00] p-6 text-center sticker-shadow -rotate-1">
            <Sparkles className="h-6 w-6 text-slate-950 mb-1" />
            <div className="font-mono-num text-6xl font-extrabold leading-none text-slate-950">
              <AnimatedCounter value={total} />
            </div>
            <span className="mt-2 font-display text-xs font-extrabold uppercase tracking-widest text-slate-800">
              {t.survey.results.totalResponses}
            </span>
          </div>

          {/* Q3 Clarity Ring */}
          <div className="flex items-center justify-between rounded-[2rem] border-2 border-slate-950 bg-white p-5 sticker-shadow">
            <div>
              <span className="font-mono-num text-xs font-extrabold text-violet-700">03</span>
              <p className="mt-1 font-display text-sm font-extrabold text-slate-950 line-clamp-2">
                {t.survey.questions.q3.prompt}
              </p>
            </div>
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg width="96" height="96" viewBox="0 0 96 96" className="-rotate-90">
                <circle cx="48" cy="48" r="38" fill="none" stroke="#E2E8F0" strokeWidth="10" />
                <circle
                  cx="48"
                  cy="48"
                  r="38"
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={q3Offset}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute text-center">
                <span className="font-mono-num text-lg font-extrabold text-slate-950">
                  {stats.q3Avg.toFixed(1)}
                </span>
                <span className="block text-[10px] font-bold text-slate-500">/5</span>
              </div>
            </div>
          </div>

          {/* Q5 Usefulness Ring */}
          <div className="flex items-center justify-between rounded-[2rem] border-2 border-slate-950 bg-white p-5 sticker-shadow">
            <div>
              <span className="font-mono-num text-xs font-extrabold text-rose-600">05</span>
              <p className="mt-1 font-display text-sm font-extrabold text-slate-950 line-clamp-2">
                {t.survey.questions.q5.prompt}
              </p>
            </div>
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg width="96" height="96" viewBox="0 0 96 96" className="-rotate-90">
                <circle cx="48" cy="48" r="38" fill="none" stroke="#E2E8F0" strokeWidth="10" />
                <circle
                  cx="48"
                  cy="48"
                  r="38"
                  fill="none"
                  stroke="#FF3366"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={q5Offset}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute text-center">
                <span className="font-mono-num text-lg font-extrabold text-slate-950">
                  ⭐{stats.q5Avg.toFixed(1)}
                </span>
                <span className="block text-[10px] font-bold text-slate-500">/5</span>
              </div>
            </div>
          </div>
        </div>

        {total === 0 ? (
          <div className="rounded-[2.5rem] border-2 border-dashed border-slate-950 bg-white p-12 text-center">
            <p className="font-display text-2xl font-extrabold text-slate-950">
              {t.survey.results.emptyState}
            </p>
            <button
              type="button"
              onClick={onTakeSurvey}
              className="mt-4 inline-flex items-center gap-2 rounded-2xl border-2 border-slate-950 bg-[#E8FF00] px-6 py-3 text-sm font-extrabold text-slate-950 sticker-shadow"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>{t.survey.results.takeSurveyBtn}</span>
            </button>
          </div>
        ) : (
          <>
            {/* Per-Question Bar Charts Grid */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Q1 Chart */}
              <div className="rounded-[2rem] border-2 border-slate-950 bg-white p-6 sticker-shadow">
                <h2 className="font-display text-lg font-extrabold text-slate-950">
                  01 · {t.survey.questions.q1.prompt}
                </h2>
                <div className="mt-4 space-y-2.5">
                  {stats.q1Counts.map((opt) => {
                    const pct = total > 0 ? Math.round((opt.count / total) * 100) : 0;
                    return (
                      <div key={opt.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-extrabold">
                          <span>
                            {opt.emoji} {t.survey.questions.q1.options[opt.id]}
                          </span>
                          <span className="font-mono-num">
                            {opt.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full border border-slate-950 bg-slate-100">
                          <div
                            className="h-full bg-rose-500 transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Q2 Chart */}
              <div className="rounded-[2rem] border-2 border-slate-950 bg-white p-6 sticker-shadow">
                <h2 className="font-display text-lg font-extrabold text-slate-950">
                  02 · {t.survey.questions.q2.prompt}
                </h2>
                <div className="mt-4 space-y-2.5">
                  {stats.q2Counts.map((opt) => {
                    const pct = total > 0 ? Math.round((opt.count / total) * 100) : 0;
                    return (
                      <div key={opt.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-extrabold">
                          <span>
                            {opt.emoji} {t.survey.questions.q2.options[opt.id]}
                          </span>
                          <span className="font-mono-num">
                            {opt.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full border border-slate-950 bg-slate-100">
                          <div
                            className="h-full bg-violet-600 transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Q3 Distribution */}
              <div className="rounded-[2rem] border-2 border-slate-950 bg-white p-6 sticker-shadow">
                <h2 className="font-display text-lg font-extrabold text-slate-950">
                  03 · {t.survey.questions.q3.prompt}
                </h2>
                <div className="mt-5 grid grid-cols-5 gap-2 items-end h-36">
                  {stats.q3Dist.map((item) => {
                    const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
                    return (
                      <div key={item.score} className="flex flex-col items-center justify-end h-full">
                        <span className="font-mono-num text-[11px] font-extrabold text-slate-700 mb-1">
                          {item.count}
                        </span>
                        <div className="w-full max-w-[40px] flex-1 flex items-end">
                          <div
                            className="w-full rounded-t-xl border-2 border-slate-950 bg-sky-400 transition-all duration-500"
                            style={{ height: `${Math.max(12, pct)}%` }}
                          />
                        </div>
                        <span className="mt-1.5 text-xl leading-none">{item.emoji}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Q4 Chart */}
              <div className="rounded-[2rem] border-2 border-slate-950 bg-white p-6 sticker-shadow">
                <h2 className="font-display text-lg font-extrabold text-slate-950">
                  04 · {t.survey.questions.q4.prompt}
                </h2>
                <div className="mt-4 space-y-2.5">
                  {stats.q4Counts.map((opt) => {
                    const pct = total > 0 ? Math.round((opt.count / total) * 100) : 0;
                    return (
                      <div key={opt.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-extrabold">
                          <span>
                            {opt.emoji} {t.survey.questions.q4.options[opt.id]}
                          </span>
                          <span className="font-mono-num">
                            {opt.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full border border-slate-950 bg-slate-100">
                          <div
                            className="h-full bg-emerald-500 transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Q5 Distribution */}
              <div className="rounded-[2rem] border-2 border-slate-950 bg-white p-6 sticker-shadow">
                <h2 className="font-display text-lg font-extrabold text-slate-950">
                  05 · {t.survey.questions.q5.prompt}
                </h2>
                <div className="mt-5 grid grid-cols-5 gap-2 items-end h-36">
                  {stats.q5Dist.map((item) => {
                    const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
                    return (
                      <div key={item.score} className="flex flex-col items-center justify-end h-full">
                        <span className="font-mono-num text-[11px] font-extrabold text-slate-700 mb-1">
                          {item.count}
                        </span>
                        <div className="w-full max-w-[40px] flex-1 flex items-end">
                          <div
                            className="w-full rounded-t-xl border-2 border-slate-950 bg-[#E8FF00] transition-all duration-500"
                            style={{ height: `${Math.max(12, pct)}%` }}
                          />
                        </div>
                        <span className="mt-1.5 font-mono-num text-xs font-extrabold text-slate-950">
                          ⭐{item.score}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Q6 Chart */}
              <div className="rounded-[2rem] border-2 border-slate-950 bg-white p-6 sticker-shadow">
                <h2 className="font-display text-lg font-extrabold text-slate-950">
                  06 · {t.survey.questions.q6.prompt}
                </h2>
                <div className="mt-4 space-y-3">
                  {stats.q6Counts.map((opt) => {
                    const pct = total > 0 ? Math.round((opt.count / total) * 100) : 0;
                    return (
                      <div key={opt.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-extrabold">
                          <span>
                            {opt.emoji} {t.survey.questions.q6.options[opt.id]}
                          </span>
                          <span className="font-mono-num">
                            {opt.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-3.5 overflow-hidden rounded-full border border-slate-950 bg-slate-100">
                          <div
                            className="h-full bg-[#FF3366] transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Q7 Improvement Notes as Sticker-Style Cards */}
            <div className="rounded-[2rem] border-2 border-slate-950 bg-white p-6 sticker-shadow">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquarePlus className="h-5 w-5 text-violet-600" />
                <h2 className="font-display text-xl font-extrabold text-slate-950">
                  07 · {t.survey.results.notesHeading}
                </h2>
              </div>

              {stats.notes.length === 0 ? (
                <p className="font-mono-num text-xs font-bold text-slate-500">
                  {t.survey.results.noNotes}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {stats.notes.map((note, idx) => {
                    const tilt = idx % 3 === 0 ? '-rotate-1' : idx % 3 === 1 ? 'rotate-1' : '-rotate-2';
                    const bg =
                      idx % 3 === 0
                        ? 'bg-[#E8FF00]'
                        : idx % 3 === 1
                        ? 'bg-sky-200'
                        : 'bg-rose-200';
                    return (
                      <div
                        key={note.id}
                        className={`rounded-2xl border-2 border-slate-950 p-4 sticker-shadow ${bg} ${tilt}`}
                      >
                        <p className="text-sm font-extrabold leading-snug text-slate-950">
                          “{note.text}”
                        </p>
                        <span className="mt-2 block font-mono-num text-[10px] font-bold text-slate-700">
                          {note.submittedAt.split('T')[0]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
