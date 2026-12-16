import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Flame,
  Layers,
  Lightbulb,
  MessageSquareText,
  Radar,
  Target,
  UploadCloud,
} from 'lucide-react';
import { ComplaintItem, PHOTOS } from '../data/complaints.ts';
import { Language, translations } from '../i18n/translations.ts';
import { AnimatedCounter } from './AnimatedCounter.tsx';
import { HandDrawnArrow, MarqueeRibbon, ZigzagDivider } from './AvantGardeArt.tsx';
import { ActiveTab } from './Navbar.tsx';
import { SafeImage } from './SafeImage.tsx';
import { SignalMap } from './SignalMap.tsx';

interface OverviewSectionProps {
  lang: Language;
  complaints: ComplaintItem[];
  totalComplaints: number;
  highSeverityCount: number;
  themeCount: number;
  accuracyPct: number;
  onNavigate: (tab: ActiveTab) => void;
}

export function OverviewSection({
  lang,
  complaints,
  totalComplaints,
  highSeverityCount,
  themeCount,
  accuracyPct,
  onNavigate,
}: OverviewSectionProps) {
  const t = translations[lang];

  const kpis = [
    {
      label: t.kpis.totalComplaints,
      value: totalComplaints,
      suffix: '',
      icon: Flame,
      bg: 'bg-rose-500 text-white',
      shape: '-rotate-2 rounded-3xl',
    },
    {
      label: t.kpis.highSeverity,
      value: highSeverityCount,
      suffix: '',
      icon: AlertTriangle,
      bg: 'bg-[#E8FF00] text-slate-950',
      shape: 'rotate-2 clip-torn-card',
    },
    {
      label: t.kpis.activeThemes,
      value: themeCount,
      suffix: '',
      icon: Layers,
      bg: 'bg-sky-400 text-slate-950',
      shape: '-rotate-1 rounded-full',
    },
    {
      label: t.kpis.agentAccuracy,
      value: accuracyPct,
      suffix: '%',
      icon: CheckCircle2,
      bg: 'bg-violet-600 text-white',
      shape: 'rotate-1 rounded-3xl',
    },
  ];

  const flowSteps = [
    {
      label: t.howItWorks.steps.upload,
      icon: UploadCloud,
      bg: 'bg-[#FF3366] text-white',
      tilt: '-rotate-3 clip-blob-a',
    },
    {
      label: t.howItWorks.steps.analyze,
      icon: Cpu,
      bg: 'bg-violet-600 text-white',
      tilt: 'rotate-2 rounded-3xl',
    },
    {
      label: t.howItWorks.steps.opportunities,
      icon: Lightbulb,
      bg: 'bg-emerald-400 text-slate-950',
      tilt: '-rotate-2 clip-blob-b',
    },
  ];

  const cards: Array<{
    key: string;
    title: string;
    target: ActiveTab;
    photo: string;
    overlayBg: string;
    shapeClass: string;
    spanClass: string;
    icon: typeof Radar;
  }> = [
    {
      key: 'clustering',
      title: t.overview.cards.clustering.title,
      target: 'radar',
      photo: PHOTOS.frustratedLaptop,
      overlayBg: 'bg-rose-500',
      shapeClass: '-rotate-2 rounded-[2rem]',
      spanClass: 'md:col-span-5',
      icon: Radar,
    },
    {
      key: 'qa',
      title: t.overview.cards.qa.title,
      target: 'ask',
      photo: PHOTOS.startupTeam,
      overlayBg: 'bg-violet-600',
      shapeClass: 'rotate-1 clip-arch',
      spanClass: 'md:col-span-4',
      icon: MessageSquareText,
    },
    {
      key: 'eval',
      title: t.overview.cards.eval.title,
      target: 'evaluation',
      photo: PHOTOS.analyticsReview,
      overlayBg: 'bg-emerald-500',
      shapeClass: '-rotate-1 rounded-[2rem]',
      spanClass: 'md:col-span-3',
      icon: Target,
    },
  ];

  return (
    <div className="bg-white pb-16 pt-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Giant Sculptural KPI Shapes */}
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className={`flex flex-col items-center justify-center border-2 border-slate-950 p-4 sm:p-6 text-center sticker-shadow card-3d ${kpi.bg} ${kpi.shape}`}
              >
                <Icon className="h-6 w-6 sm:h-7 sm:w-7 mb-2 opacity-90" />
                <div className="font-mono-num text-4xl sm:text-6xl font-extrabold leading-none tracking-tighter">
                  <AnimatedCounter value={kpi.value} decimals={0} suffix={kpi.suffix} />
                </div>
                <span className="mt-2 font-display text-[11px] sm:text-xs font-extrabold uppercase tracking-widest">
                  {kpi.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* 3-Step Flow Collage with Hand-Drawn Scribble Arrows */}
        <div className="relative overflow-hidden rounded-[2.5rem] border-2 border-slate-950 bg-[#E8FF00] bg-halftone p-6 sm:p-10 sticker-shadow">
          <h2 className="text-center font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-slate-950">
            {t.howItWorks.title}
          </h2>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 md:flex-row md:gap-5">
            {flowSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={step.label} className="flex flex-col md:flex-row items-center gap-4">
                  <div className="flex flex-col items-center gap-3 group">
                    <div
                      className={`flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center border-2 border-slate-950 sticker-shadow transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 ${step.bg} ${step.tilt}`}
                    >
                      <Icon className="h-12 w-12" />
                    </div>
                    <span className="rounded-xl border-2 border-slate-950 bg-white px-4 py-1 font-display text-base font-extrabold text-slate-950">
                      {step.label}
                    </span>
                  </div>

                  {idx < flowSteps.length - 1 && (
                    <HandDrawnArrow className="h-10 w-16 text-slate-950 rotate-90 md:rotate-0 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Collage Module Cards */}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tighter text-slate-950">
              {t.overview.sectionTitle}
            </h2>
            <p className="font-mono-num text-xs font-extrabold uppercase tracking-wider text-violet-700">
              {t.overview.sectionSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 items-stretch">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => onNavigate(card.target)}
                  className={`${card.spanClass} ${card.shapeClass} group relative min-h-[260px] overflow-hidden border-2 border-slate-950 ${card.overlayBg} text-left card-3d focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-400`}
                >
                  <SafeImage
                    src={card.photo}
                    alt={card.title}
                    className="absolute inset-0 h-full w-full object-cover duotone-photo mix-blend-multiply transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-halftone-light opacity-35" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />

                  <div className="relative z-10 flex h-full flex-col justify-between p-6 text-white">
                    <div className="flex items-center justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-slate-950 bg-[#E8FF00] text-slate-950 transition-transform duration-300 group-hover:rotate-12">
                        <Icon className="h-6 w-6" />
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-slate-950/60 backdrop-blur-sm transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>

                    <h3 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tighter drop-shadow">
                      {card.title}
                    </h3>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mini Interactive US Signal Map */}
        <SignalMap
          lang={lang}
          complaints={complaints}
          variant="mini"
          onOpenFullMap={() => onNavigate('radar')}
        />

        {/* Surreal Stamp Analyst Spotlight */}
        <div className="relative overflow-hidden rounded-[2.5rem] border-2 border-slate-950 bg-violet-700 text-white sticker-shadow">
          <SafeImage
            src={PHOTOS.fintechCity}
            alt="City pulse"
            className="absolute inset-0 h-full w-full object-cover duotone-photo opacity-25 mix-blend-screen"
          />
          <div className="relative z-10 grid grid-cols-1 items-center gap-6 p-7 sm:p-10 md:grid-cols-12">
            <div className="md:col-span-3 flex justify-center md:justify-start">
              <div className="h-28 w-28 overflow-hidden clip-blob-a border-2 border-[#E8FF00] bg-rose-500 shadow-xl rotate-3">
                <SafeImage
                  src={PHOTOS.leadAnalyst}
                  alt={t.overview.spotlight.name}
                  className="h-full w-full object-cover contrast-125"
                />
              </div>
            </div>

            <div className="md:col-span-5 text-center md:text-left">
              <span className="inline-block rounded-lg border-2 border-slate-950 bg-[#E8FF00] px-2.5 py-0.5 text-xs font-extrabold text-slate-950 -rotate-2">
                {t.overview.spotlight.name}
              </span>
              <blockquote className="mt-3 font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                {t.overview.spotlight.quote}
              </blockquote>
            </div>

            <div className="md:col-span-4 flex justify-center md:justify-end">
              <div className="rounded-3xl border-2 border-slate-950 bg-emerald-300 px-6 py-4 text-center text-slate-950 sticker-shadow rotate-2">
                <span className="font-mono-num text-3xl sm:text-4xl font-extrabold block leading-none">
                  {t.overview.spotlight.statValue}
                </span>
                <span className="mt-1 block text-xs font-extrabold uppercase tracking-wider">
                  {t.overview.spotlight.statLabel}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Zigzag + Marquee Footer Transition */}
      <div className="mt-12">
        <ZigzagDivider fill="#09090b" />
        <MarqueeRibbon text={t.hero.marquee} reverse />
      </div>
    </div>
  );
}
