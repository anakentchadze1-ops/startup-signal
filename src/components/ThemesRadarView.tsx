import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  CreditCard,
  Download,
  FileSpreadsheet,
  FileWarning,
  Home,
  Lightbulb,
  Plus,
  Radar,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ComplaintItem,
  PHOTOS,
  SEVERITY_EMOJI,
  SEVERITY_PERCENT,
  SeverityLevel,
  THEMES,
  ThemeId,
  US_STATE_TILES,
  WORLD_COUNTRY_TILES,
} from '../data/complaints.ts';
import { Language, translations } from '../i18n/translations.ts';
import { parseCustomComplaintsCsv } from '../utils/csvParser.ts';
import { classifyNarrativeHeuristic } from '../utils/heuristicEngine.ts';
import { SEVERITY_STYLES, THEME_STYLES } from '../utils/themeColors.ts';
import { MagneticButton, SplitPosterText, ZigzagDivider } from './AvantGardeArt.tsx';
import { SafeImage } from './SafeImage.tsx';
import { SignalMap } from './SignalMap.tsx';

interface ThemesRadarViewProps {
  lang: Language;
  complaints: ComplaintItem[];
  onAddComplaint: (item: ComplaintItem) => void;
  onReplaceComplaints: (items: ComplaintItem[]) => void;
  highlightedComplaintId: string | null;
  onExportReport: () => void;
  onShowToast: (msg: string) => void;
  externalScanSignal?: number;
  externalExpandTheme?: ThemeId | null;
}

const THEME_ICONS: Record<ThemeId, typeof CreditCard> = {
  'hidden-fees': CreditCard,
  'dispute-delays': ShieldAlert,
  'p2p-fraud': Send,
  'credit-reporting': FileWarning,
  'loan-servicing': Home,
};

const SCULPT_SHAPES: Record<ThemeId, string> = {
  'hidden-fees': 'clip-blob-a -rotate-2',
  'dispute-delays': 'rounded-full rotate-2',
  'p2p-fraud': 'clip-arch -rotate-1',
  'credit-reporting': 'clip-blob-b rotate-2',
  'loan-servicing': 'rounded-[2.2rem] -rotate-2',
};

interface PipelineStepUI {
  key: 'reading' | 'clustering' | 'findingQuotes' | 'generatingIdeas';
  label: string;
  activeBg: string;
  doneBg: string;
  surface: string;
}

export function AgentPipelineProgress({
  lang,
  activeStepIndex,
}: {
  lang: Language;
  activeStepIndex: number;
}) {
  const t = translations[lang];

  const steps: PipelineStepUI[] = [
    {
      key: 'reading',
      label: t.polish.analyzePipeline.steps.reading,
      activeBg: 'bg-[#FF3366] text-white',
      doneBg: 'bg-slate-950 text-[#E8FF00]',
      surface: 'bg-rose-100',
    },
    {
      key: 'clustering',
      label: t.polish.analyzePipeline.steps.clustering,
      activeBg: 'bg-violet-600 text-white',
      doneBg: 'bg-slate-950 text-[#E8FF00]',
      surface: 'bg-violet-100',
    },
    {
      key: 'findingQuotes',
      label: t.polish.analyzePipeline.steps.findingQuotes,
      activeBg: 'bg-sky-500 text-white',
      doneBg: 'bg-slate-950 text-[#E8FF00]',
      surface: 'bg-sky-100',
    },
    {
      key: 'generatingIdeas',
      label: t.polish.analyzePipeline.steps.generatingIdeas,
      activeBg: 'bg-emerald-500 text-white',
      doneBg: 'bg-slate-950 text-[#E8FF00]',
      surface: 'bg-emerald-100',
    },
  ];

  return (
    <div className="rounded-3xl border-2 border-slate-950 bg-white p-5 sticker-shadow animate-fade-up">
      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-violet-700 mb-3">
        <Sparkles className="h-4 w-4 animate-spin" />
        <span>{t.polish.analyzePipeline.runningTitle}</span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {steps.map((step, idx) => {
          const isDone = activeStepIndex > idx;
          const isActive = activeStepIndex === idx;
          return (
            <div
              key={step.key}
              className={`flex items-center gap-2.5 rounded-2xl border-2 border-slate-950 px-3.5 py-3 transition-all duration-300 ${
                isDone || isActive ? `${step.surface}` : 'bg-slate-50 opacity-50'
              }`}
            >
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-slate-950 text-xs font-extrabold ${
                  isDone
                    ? `${step.doneBg} animate-check-pop`
                    : isActive
                    ? `${step.activeBg} animate-pulse`
                    : 'bg-white text-slate-600'
                }`}
              >
                {isDone ? (
                  <Check className="h-4 w-4 stroke-[3]" />
                ) : (
                  <span className="font-mono-num">{idx + 1}</span>
                )}
              </div>
              <span className="text-xs sm:text-sm font-extrabold text-slate-950">{step.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ThemesRadarView({
  lang,
  complaints,
  onAddComplaint,
  onReplaceComplaints,
  highlightedComplaintId,
  onExportReport,
  onShowToast,
  externalScanSignal,
  externalExpandTheme,
}: ThemesRadarViewProps) {
  const t = translations[lang];
  const csvInputRef = useRef<HTMLInputElement | null>(null);

  const [expandedThemeId, setExpandedThemeId] = useState<ThemeId | null>(null);
  const [expandedTicketIds, setExpandedTicketIds] = useState<Record<string, boolean>>({});
  const [selectedTheme, setSelectedTheme] = useState<ThemeId | 'all'>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<SeverityLevel | 'all'>('all');
  const [selectedProduct, setSelectedProduct] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [scanStep, setScanStep] = useState<number | null>(null);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [customProduct, setCustomProduct] = useState('Checking / Savings');
  const [customCompany, setCustomCompany] = useState('Digital Bank');
  const [customCountry, setCustomCountry] = useState('GE');
  const [customState, setCustomState] = useState('CA');
  const [customNarrative, setCustomNarrative] = useState('');
  const [customError, setCustomError] = useState('');
  const [modalStep, setModalStep] = useState<number | null>(null);

  useEffect(() => {
    if (externalExpandTheme) {
      setExpandedThemeId(externalExpandTheme);
    }
  }, [externalExpandTheme]);

  const runRadarScan = () => {
    if (scanStep !== null) return;
    setScanStep(0);
    window.setTimeout(() => setScanStep(1), 420);
    window.setTimeout(() => setScanStep(2), 840);
    window.setTimeout(() => setScanStep(3), 1260);
    window.setTimeout(() => setScanStep(4), 1680);
    window.setTimeout(() => {
      setScanStep(null);
      onShowToast(t.polish.analyzePipeline.scanCompleteToast);
    }, 2250);
  };

  useEffect(() => {
    if (externalScanSignal && externalScanSignal > 0) {
      runRadarScan();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalScanSignal]);

  const products = useMemo(() => {
    const set = new Set(complaints.map((c) => c.product));
    return Array.from(set);
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    return complaints.filter((item) => {
      if (selectedTheme !== 'all' && item.themeId !== selectedTheme) return false;
      if (selectedSeverity !== 'all' && item.severity !== selectedSeverity) return false;
      if (selectedProduct !== 'all' && item.product !== selectedProduct) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${item.id} ${item.product} ${item.title.en} ${item.title.ka} ${item.quote}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [complaints, selectedTheme, selectedSeverity, selectedProduct, searchQuery]);

  const resetFilters = () => {
    setSelectedTheme('all');
    setSelectedSeverity('all');
    setSelectedProduct('all');
    setSearchQuery('');
  };

  const handleJumpToThemeCard = (themeId: ThemeId) => {
    setExpandedThemeId(themeId);
    window.setTimeout(() => {
      const el = document.getElementById(`theme-card-${themeId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  };

  const handleCopyTicket = async (item: ComplaintItem) => {
    const text = `[${item.id}] ${item.product} (${SEVERITY_EMOJI[item.severity]})\n"${item.quote}"`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    onShowToast(`${t.polish.ticket.copiedToast} (${item.id})`);
  };

  const handleCsvChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const imported = parseCustomComplaintsCsv(text);
      if (imported.length === 0) {
        onShowToast(t.actions.csvErrorToast);
        return;
      }
      onReplaceComplaints(imported);
      onShowToast(`${t.actions.csvLoadedToast} (${imported.length})`);
    };
    reader.readAsText(file);
  };

  const handleAnalyzeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (customNarrative.trim().length < 20) {
      setCustomError(lang === 'ka' ? 'მინიმუმ 20 სიმბოლო.' : 'Min 20 characters.');
      return;
    }

    setCustomError('');
    setModalStep(0);

    const stepTimers = [
      window.setTimeout(() => setModalStep(1), 350),
      window.setTimeout(() => setModalStep(2), 700),
      window.setTimeout(() => setModalStep(3), 1050),
    ];

    try {
      let result = classifyNarrativeHeuristic(customNarrative, customProduct);
      try {
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ narrative: customNarrative, product: customProduct }),
        });
        if (res.ok) {
          const data = await res.json();
          if (!data.fallback && data.themeId) {
            result = {
              themeId: data.themeId,
              severity: data.severity,
              title: data.title,
              summary: data.summary,
              confidence: data.confidence ?? 0.9,
              mode: 'gemini',
            };
          }
        }
      } catch {
        // Heuristic fallback ready
      }

      await new Promise((r) => window.setTimeout(r, 1400));
      setModalStep(4);
      await new Promise((r) => window.setTimeout(r, 380));

      const nextNumber = 101 + complaints.length;
      const newComplaint: ComplaintItem = {
        id: `CFPB-${nextNumber}`,
        product: customProduct,
        companyType: customCompany.trim() || 'Financial Institution',
        date: new Date().toISOString().split('T')[0],
        country: customCountry || undefined,
        state: customCountry === 'US' && customState ? customState : undefined,
        severity: result.severity,
        themeId: result.themeId,
        title: result.title,
        summary: result.summary,
        quote: customNarrative.trim(),
        financialImpactUsd: 450,
        responseTimeDays: 1,
      };

      onAddComplaint(newComplaint);
      setExpandedThemeId(result.themeId);
      setCustomNarrative('');
      setIsAddOpen(false);
    } finally {
      stepTimers.forEach((id) => window.clearTimeout(id));
      setModalStep(null);
    }
  };

  const maxThemeCount = Math.max(
    1,
    ...THEMES.map((th) => complaints.filter((c) => c.themeId === th.id).length)
  );

  return (
    <section className="animate-tab-in bg-[#FFF8FB] bg-grain pb-16">
      {/* Editorial Poster Banner */}
      <div className="relative overflow-hidden border-b-2 border-slate-950 bg-gradient-to-r from-[#FF3366] via-violet-600 to-sky-500 text-white">
        <SafeImage
          src={PHOTOS.frustratedLaptop}
          alt={t.radar.title}
          className="absolute inset-0 h-full w-full object-cover duotone-photo opacity-25 mix-blend-multiply"
        />
        <div className="pointer-events-none absolute inset-0 bg-halftone-light opacity-30" />

        <div className="relative mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-8">
          <div>
            <span className="inline-block -rotate-2 rounded-lg border-2 border-slate-950 bg-[#E8FF00] px-2.5 py-0.5 font-mono-num text-[11px] font-extrabold text-slate-950">
              {t.sampleNotice}
            </span>
            <h1 className="mt-2 font-display text-5xl sm:text-7xl font-extrabold tracking-tighter leading-none">
              <SplitPosterText text={t.radar.title} />
            </h1>
            <p className="mt-2 font-mono-num text-xs sm:text-sm font-bold text-white/95">
              {t.radar.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <MagneticButton
              demoTarget="run-radar-scan"
              onClick={runRadarScan}
              disabled={scanStep !== null}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-950 bg-[#E8FF00] px-4 py-2.5 text-sm font-extrabold text-slate-950 sticker-shadow disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Radar className="h-4 w-4" />
              <span>{t.polish.analyzePipeline.runScanBtn}</span>
            </MagneticButton>

            <MagneticButton
              onClick={() => setIsAddOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-950 bg-white px-4 py-2.5 text-sm font-extrabold text-slate-950 sticker-shadow whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>{t.actions.analyzeCustom}</span>
            </MagneticButton>

            <input
              ref={csvInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvChange}
              className="hidden"
            />
            <MagneticButton
              onClick={() => csvInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-950 bg-sky-300 px-4 py-2.5 text-sm font-extrabold text-slate-950 sticker-shadow whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>{t.actions.uploadCsv}</span>
            </MagneticButton>

            <MagneticButton
              onClick={onExportReport}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-950 bg-emerald-300 px-4 py-2.5 text-sm font-extrabold text-slate-950 sticker-shadow whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4" />
              <span>{t.actions.exportReport}</span>
            </MagneticButton>
          </div>
        </div>
        <ZigzagDivider fill="#FFF8FB" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* 4-Step Animated Progress Pipeline */}
        {scanStep !== null && (
          <div className="mb-7">
            <AgentPipelineProgress lang={lang} activeStepIndex={scanStep} />
          </div>
        )}

        {/* VISUAL SIGNAL MAP (Hides gracefully if custom CSV lacks a state column) */}
        <div className="mb-8">
          <SignalMap
            lang={lang}
            complaints={complaints}
            variant="full"
            onJumpToComplaint={(complaintId) => {
              const el = document.getElementById(`complaint-${complaintId}`);
              el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
          />
        </div>

        {/* THEMES AS HUGE COLORFUL SHAPES WITH EMOJI & BIG NUMBERS */}
        <div className="relative overflow-hidden rounded-[2.5rem] border-2 border-slate-950 bg-white p-6 sm:p-8 sticker-shadow">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              {t.polish.bubbleMap.title}
            </h2>
            <span className="font-mono-num text-xs font-extrabold uppercase tracking-wider text-violet-700">
              {t.polish.bubbleMap.subtitle}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 sm:gap-9 py-4">
            {THEMES.map((theme, idx) => {
              const themeItems = complaints.filter((c) => c.themeId === theme.id);
              const count = themeItems.length;
              const ratio = count / maxThemeCount;
              const sizePx = Math.round(132 + ratio * 52);
              const style = THEME_STYLES[theme.colorKey];
              const driftClass =
                idx % 3 === 0 ? 'animate-drift-1' : idx % 3 === 1 ? 'animate-drift-2' : 'animate-drift-3';
              const topSeverity: SeverityLevel = themeItems.some((c) => c.severity === 'critical')
                ? 'critical'
                : themeItems.some((c) => c.severity === 'high')
                ? 'high'
                : 'medium';
              const isSelected = expandedThemeId === theme.id;

              return (
                <button
                  key={theme.id}
                  type="button"
                  data-demo-target={`bubble-${theme.id}`}
                  onClick={() => handleJumpToThemeCard(theme.id)}
                  style={{ width: `${sizePx}px`, height: `${sizePx}px` }}
                  className={`group relative flex flex-col items-center justify-center border-2 border-slate-950 bg-gradient-to-br ${style.gradientHeader} p-4 text-center text-white sticker-shadow transition-transform duration-300 hover:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-400 ${SCULPT_SHAPES[theme.id]} ${driftClass} ${
                    isSelected ? 'ring-4 ring-[#E8FF00] scale-105' : ''
                  }`}
                >
                  <span className="text-2xl leading-none mb-1" aria-hidden="true">
                    {SEVERITY_EMOJI[topSeverity]}
                  </span>
                  <span className="font-mono-num text-4xl sm:text-5xl font-extrabold leading-none tracking-tighter">
                    {count}
                  </span>
                  <span className="mt-1.5 text-[11px] font-extrabold uppercase tracking-wider leading-tight">
                    {theme.shortLabel[lang]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* TAP-TO-REVEAL THEME CARDS */}
        <div className="mt-10">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
            {t.radar.themesHeading}
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-5">
            {THEMES.map((theme) => {
              const themeComplaints = complaints.filter((c) => c.themeId === theme.id);
              const pctShare =
                complaints.length > 0 ? Math.round((themeComplaints.length / complaints.length) * 100) : 0;
              const topSeverity: SeverityLevel = themeComplaints.some((c) => c.severity === 'critical')
                ? 'critical'
                : themeComplaints.some((c) => c.severity === 'high')
                ? 'high'
                : 'medium';
              const isExpanded = expandedThemeId === theme.id;
              const style = THEME_STYLES[theme.colorKey];
              const Icon = THEME_ICONS[theme.id];

              return (
                <article
                  key={theme.id}
                  id={`theme-card-${theme.id}`}
                  className="overflow-hidden rounded-[2rem] border-2 border-slate-950 bg-white sticker-shadow"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {/* Surreal Duotone Photo + Giant Number */}
                    <div className={`relative h-40 lg:h-auto lg:col-span-3 overflow-hidden border-b-2 lg:border-b-0 lg:border-r-2 border-slate-950 bg-gradient-to-br ${style.gradientHeader}`}>
                      <SafeImage
                        src={theme.photo}
                        alt={theme.shortLabel[lang]}
                        className="h-full w-full object-cover duotone-photo mix-blend-multiply"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-halftone-light opacity-35" />
                      <div className="absolute inset-0 flex items-center justify-between px-5 py-4 text-white lg:flex-col lg:items-start lg:justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-slate-950 bg-[#E8FF00] text-slate-950">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono-num text-4xl font-extrabold leading-none">
                            {themeComplaints.length}
                          </span>
                          <span className="text-xs font-extrabold uppercase tracking-wider">
                            {t.radar.themeCard.complaintsCount}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Visual Summary + Tap-to-Reveal Details */}
                    <div className="lg:col-span-9 p-5 sm:p-6 flex flex-col justify-center">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <span
                            className="text-3xl leading-none"
                            title={t.radar.severityLabels[topSeverity]}
                            aria-label={t.radar.severityLabels[topSeverity]}
                          >
                            {SEVERITY_EMOJI[topSeverity]}
                          </span>
                          <div>
                            <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950">
                              {theme.shortLabel[lang]}
                            </h3>
                            <div className="mt-1.5 flex items-center gap-2.5">
                              <div className="h-3 w-36 sm:w-48 overflow-hidden rounded-full border border-slate-950 bg-slate-100">
                                <div
                                  className={`h-full ${style.barFill} transition-all duration-500`}
                                  style={{ width: `${Math.max(15, pctShare * 2)}%` }}
                                />
                              </div>
                              <span className="font-mono-num text-xs font-extrabold text-slate-950">
                                {pctShare}%
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setExpandedThemeId(isExpanded ? null : theme.id)}
                          aria-expanded={isExpanded}
                          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-950 bg-[#E8FF00] px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-yellow-300 btn-joy whitespace-nowrap shrink-0"
                        >
                          <span>{isExpanded ? t.radar.themeCard.collapse : t.radar.themeCard.expand}</span>
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-300 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {/* Hidden until tapped */}
                      <div className="expandable-grid" data-open={isExpanded ? 'true' : 'false'}>
                        <div className="expandable-inner">
                          <div className="mt-5 grid grid-cols-1 gap-4 border-t-2 border-slate-100 pt-5 md:grid-cols-12">
                            <div className="md:col-span-5 flex items-center gap-3 rounded-2xl border-2 border-slate-950 bg-[#E8FF00] p-4">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-slate-950 bg-white text-slate-950">
                                <Lightbulb className="h-5 w-5" />
                              </div>
                              <div>
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-700">
                                  {t.radar.themeCard.ideaLabel}
                                </span>
                                <p className="font-display text-sm font-extrabold text-slate-950 leading-snug">
                                  {theme.startupIdea[lang]}
                                </p>
                              </div>
                            </div>

                            <div className={`md:col-span-7 rounded-2xl border-2 border-slate-950 bg-gradient-to-br ${style.gradientSoft} p-4`}>
                              <span className={`text-[10px] font-extrabold uppercase tracking-wider ${style.accentText}`}>
                                {t.radar.themeCard.insightLabel}
                              </span>
                              <p className="mt-1 text-sm font-bold text-slate-950">
                                {theme.insight[lang]}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                            {themeComplaints.slice(0, 2).map((c) => (
                              <div key={c.id} className="flex items-start gap-3">
                                <div className="relative shrink-0">
                                  <SafeImage
                                    src={PHOTOS.frustratedLaptop}
                                    alt={c.id}
                                    className="h-10 w-10 rounded-full object-cover border-2 border-slate-950 duotone-photo"
                                  />
                                  <span className="absolute -bottom-1 -right-1 text-sm leading-none" aria-hidden="true">
                                    {SEVERITY_EMOJI[c.severity]}
                                  </span>
                                </div>
                                <div className="flex-1 rounded-2xl rounded-tl-sm border-2 border-slate-950 bg-slate-50 px-4 py-3">
                                  <p className="text-xs italic leading-relaxed text-slate-800">
                                    “{c.quote}”
                                  </p>
                                  <span className="mt-1.5 block font-mono-num text-[11px] font-extrabold text-slate-500">
                                    {c.id} · {c.product}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Complaint Voices Feed */}
        <div className="mt-14">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
              {t.radar.complaintsHeading} ({filteredComplaints.length})
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[180px] flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.radar.searchPlaceholder}
                  className="w-full rounded-xl border-2 border-slate-950 bg-white py-2 pl-9 pr-3 text-sm font-semibold text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
              </div>

              <select
                value={selectedTheme}
                onChange={(e) => setSelectedTheme(e.target.value as ThemeId | 'all')}
                aria-label="Filter by theme"
                className="rounded-xl border-2 border-slate-950 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-slate-950"
              >
                <option value="all">{t.radar.filters.allThemes}</option>
                {THEMES.map((th) => (
                  <option key={th.id} value={th.id}>
                    {th.shortLabel[lang]}
                  </option>
                ))}
              </select>

              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value as SeverityLevel | 'all')}
                aria-label="Filter by severity"
                className="rounded-xl border-2 border-slate-950 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-slate-950"
              >
                <option value="all">{t.radar.filters.allSeverities}</option>
                {(['critical', 'high', 'medium', 'low'] as SeverityLevel[]).map((sev) => (
                  <option key={sev} value={sev}>
                    {SEVERITY_EMOJI[sev]} {t.radar.severityLabels[sev]}
                  </option>
                ))}
              </select>

              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                aria-label="Filter by product"
                className="rounded-xl border-2 border-slate-950 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-slate-950"
              >
                <option value="all">{t.radar.filters.allProducts}</option>
                {products.map((prod) => (
                  <option key={prod} value={prod}>
                    {prod}
                  </option>
                ))}
              </select>

              {(selectedTheme !== 'all' ||
                selectedSeverity !== 'all' ||
                selectedProduct !== 'all' ||
                searchQuery.trim() !== '') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 rounded-xl border-2 border-slate-950 bg-[#E8FF00] px-3 py-2 text-xs font-extrabold text-slate-950"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.radar.filters.clear}</span>
                </button>
              )}
            </div>
          </div>

          {filteredComplaints.length === 0 ? (
            <div className="mt-6 rounded-3xl border-2 border-dashed border-slate-950 bg-white p-10 text-center">
              <p className="text-sm font-extrabold text-slate-950">{t.radar.emptyState}</p>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredComplaints.map((item) => {
                const theme = THEMES.find((th) => th.id === item.themeId) ?? THEMES[0];
                const themeStyle = THEME_STYLES[theme.colorKey];
                const sevStyle = SEVERITY_STYLES[item.severity];
                const isHighlighted = highlightedComplaintId === item.id;
                const isDetailOpen = Boolean(expandedTicketIds[item.id]);

                return (
                  <article
                    key={item.id}
                    id={`complaint-${item.id}`}
                    className={`flex flex-col justify-between rounded-3xl border-2 border-slate-950 bg-white p-5 card-3d ${
                      isHighlighted ? 'ring-4 ring-[#E8FF00]' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono-num text-xs font-extrabold text-slate-950">
                          {item.id}
                          {item.state ? ` · ${item.state}` : ''} · {item.product}
                        </span>

                        <div
                          className="flex items-center gap-2"
                          title={t.radar.severityLabels[item.severity]}
                        >
                          <div className="h-2.5 w-16 overflow-hidden rounded-full border border-slate-950 bg-slate-100">
                            <div
                              className={`h-full ${sevStyle.barClass}`}
                              style={{ width: `${SEVERITY_PERCENT[item.severity]}%` }}
                            />
                          </div>
                          <span className="text-xl leading-none" aria-label={t.radar.severityLabels[item.severity]}>
                            {SEVERITY_EMOJI[item.severity]}
                          </span>
                        </div>
                      </div>

                      <h3 className="mt-2 font-display text-lg font-extrabold text-slate-950">
                        {item.title[lang]}
                      </h3>

                      <div className="mt-3 flex items-start gap-2.5">
                        <div className="relative shrink-0">
                          <SafeImage
                            src={theme.photo}
                            alt={item.id}
                            className="h-9 w-9 rounded-full object-cover border-2 border-slate-950 duotone-photo"
                          />
                          <span className="absolute -bottom-1 -right-1 text-xs leading-none" aria-hidden="true">
                            {SEVERITY_EMOJI[item.severity]}
                          </span>
                        </div>
                        <div className="flex-1 rounded-2xl rounded-tl-sm border-2 border-slate-950 bg-slate-50 px-3.5 py-2.5">
                          <p className="text-xs sm:text-sm italic leading-relaxed text-slate-800">
                            “{item.quote}”
                          </p>
                        </div>
                      </div>

                      {isDetailOpen && (
                        <p className="mt-3 rounded-xl border border-slate-950 bg-[#E8FF00]/60 px-3 py-2 text-xs font-semibold text-slate-950 animate-fade-up">
                          {item.summary[lang]}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-slate-100 pt-3 text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className={`font-extrabold ${themeStyle.accentText}`}>
                          {theme.shortLabel[lang]}
                        </span>
                        <span className="font-mono-num font-extrabold text-slate-700">
                          ${item.financialImpactUsd.toLocaleString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedTicketIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                          }
                          className="rounded-lg border border-slate-950 bg-violet-100 px-2.5 py-1 text-xs font-extrabold text-slate-950 hover:bg-violet-200"
                        >
                          {isDetailOpen ? t.actions.showLess : t.actions.showMore}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopyTicket(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-950 bg-white px-2.5 py-1 text-xs font-extrabold text-slate-950 hover:bg-[#E8FF00]"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>{t.polish.ticket.copyBtn}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add Custom Complaint Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-complaint-title"
        >
          <div className="w-full max-w-lg rounded-3xl border-2 border-slate-950 bg-white p-6 sticker-shadow animate-modal-spring">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="custom-complaint-title" className="font-display text-2xl font-extrabold text-slate-950">
                  {t.radar.customModal.title}
                </h3>
                <p className="mt-0.5 text-xs font-bold text-slate-600">{t.radar.customModal.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                aria-label={t.actions.close}
                className="rounded-xl border-2 border-slate-950 p-1 text-slate-950 hover:bg-[#E8FF00]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalStep !== null ? (
              <div className="mt-5">
                <AgentPipelineProgress lang={lang} activeStepIndex={modalStep} />
              </div>
            ) : (
              <form onSubmit={handleAnalyzeSubmit} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-950 mb-1">
                      {t.radar.customModal.productLabel}
                    </label>
                    <select
                      value={customProduct}
                      onChange={(e) => setCustomProduct(e.target.value)}
                      className="w-full rounded-xl border-2 border-slate-950 px-3 py-2 text-sm font-semibold text-slate-950"
                    >
                      <option value="Checking / Savings">Checking / Savings</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="Digital Wallet / P2P">Digital Wallet / P2P</option>
                      <option value="Credit Reporting">Credit Reporting</option>
                      <option value="Mortgage">Mortgage</option>
                      <option value="Auto Loan">Auto Loan</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-slate-950 mb-1">
                      {t.radar.customModal.companyLabel}
                    </label>
                    <input
                      type="text"
                      value={customCompany}
                      onChange={(e) => setCustomCompany(e.target.value)}
                      className="w-full rounded-xl border-2 border-slate-950 px-3 py-2 text-sm font-semibold text-slate-950"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-slate-950 mb-1">
                      Country
                    </label>
                    <select
                      value={customCountry}
                      onChange={(e) => setCustomCountry(e.target.value)}
                      className="w-full rounded-xl border-2 border-slate-950 px-3 py-2 text-sm font-semibold text-slate-950"
                    >
                      <option value="">None</option>
                      {WORLD_COUNTRY_TILES.map((ct) => (
                        <option key={ct.code} value={ct.code}>
                          {ct.flag} {ct.code}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {customCountry === 'US' && (
                  <div>
                    <label className="block text-xs font-extrabold text-slate-950 mb-1">
                      State (US)
                    </label>
                    <select
                      value={customState}
                      onChange={(e) => setCustomState(e.target.value)}
                      className="w-full rounded-xl border-2 border-slate-950 px-3 py-2 text-sm font-semibold text-slate-950"
                    >
                      <option value="">None</option>
                      {US_STATE_TILES.map((st) => (
                        <option key={st.code} value={st.code}>
                          {st.code}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-extrabold text-slate-950 mb-1">
                    {t.radar.customModal.narrativeLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={customNarrative}
                    onChange={(e) => setCustomNarrative(e.target.value)}
                    placeholder={t.radar.customModal.narrativePlaceholder}
                    className="w-full rounded-xl border-2 border-slate-950 px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400"
                  />
                  {customError && (
                    <p className="mt-1 flex items-center gap-1 text-xs font-bold text-rose-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{customError}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="rounded-xl border-2 border-slate-950 px-4 py-2 text-sm font-extrabold text-slate-950"
                  >
                    {t.actions.cancel}
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-950 bg-[#E8FF00] px-5 py-2 text-sm font-extrabold text-slate-950 sticker-shadow btn-joy"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{t.radar.customModal.runBtn}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
