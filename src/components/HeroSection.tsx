import { useEffect, useState } from 'react';
import { ArrowUpRight, ClipboardList, PlayCircle, Sparkles } from 'lucide-react';
import { PHOTOS } from '../data/complaints.ts';
import { Language, translations } from '../i18n/translations.ts';
import { TeamWorkspaceData } from '../utils/teamStorage.ts';
import {
  HandDrawnArrow,
  MagneticButton,
  MarqueeRibbon,
  SplitPosterText,
  StarburstSeal,
} from './AvantGardeArt.tsx';
import { SafeImage } from './SafeImage.tsx';
import { ActiveTab } from './Navbar.tsx';

interface HeroSectionProps {
  lang: Language;
  activeTeam: TeamWorkspaceData | null;
  totalComplaints: number;
  highSeverityCount: number;
  themeCount: number;
  accuracyPct: number;
  onNavigate: (tab: ActiveTab) => void;
  onOpenRegister: () => void;
  onStartAutoDemo: () => void;
  onOpenSurvey: () => void;
}

export function HeroSection({
  lang,
  activeTeam,
  totalComplaints,
  highSeverityCount,
  themeCount,
  onNavigate,
  onOpenRegister,
  onStartAutoDemo,
  onOpenSurvey,
}: HeroSectionProps) {
  const t = translations[lang];
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);

  const frustrationPct =
    totalComplaints > 0 ? Math.round((highSeverityCount / totalComplaints) * 100) : 0;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let raf = 0;
    const onScroll = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => {
        setScrollY(Math.min(260, window.scrollY));
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const rect = e.currentTarget.getBoundingClientRect();
    setPointer({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 24,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 18,
    });
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPointer({ x: 0, y: 0 })}
      className="relative overflow-hidden bg-[#FAF9FF] bg-grain pt-6 sm:pt-10"
    >
      {/* Morphing art blobs & glowing orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-[28rem] w-[28rem] rounded-full bg-rose-400/35 blur-3xl animate-blob-1"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 -right-24 h-[30rem] w-[30rem] rounded-full bg-violet-500/25 blur-3xl animate-blob-2"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 left-1/3 h-72 w-72 rounded-full bg-[#E8FF00]/45 blur-3xl animate-blob-3"
      />

      {/* Top tiny precise label + single Demo button */}
      <div className="relative z-20 mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="inline-block -rotate-2 rounded-full border-2 border-slate-950 bg-[#E8FF00] px-3 py-0.5 font-mono-num text-[11px] font-extrabold uppercase tracking-wider text-slate-950 shadow-[2px_3px_0px_#09090b]">
            {t.hero.kicker}
          </span>
        </div>

        <button
          type="button"
          onClick={onStartAutoDemo}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-950 bg-rose-500 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-[2px_3px_0px_#09090b] hover:bg-rose-600 transition-colors whitespace-nowrap shrink-0 btn-joy"
        >
          <PlayCircle className="h-3.5 w-3.5" />
          <span>{t.polish.autoDemo.startBtn}</span>
        </button>
      </div>

      {/* GIANT POSTER STAGE: SIGNAL + surreal photo cut-outs */}
      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-4 sm:px-6 lg:px-8">
        <div className="relative flex flex-col justify-between gap-6 sm:gap-2">
          {/* Surreal Collage Layer */}
          <div className="grid grid-cols-12 items-center gap-3 sm:gap-5 pt-4 sm:pt-8">
            {/* Left Arch Duotone Photo Cut-out */}
            <div
              style={{
                transform: `translate3d(${pointer.x * 0.4}px, ${scrollY * -0.1}px, 0) rotate(-3deg)`,
                transition: 'transform 0.2s ease-out',
              }}
              className="col-span-6 sm:col-span-4 relative z-10"
            >
              <div className="relative overflow-hidden clip-arch border-2 border-slate-950 bg-rose-500 sticker-shadow group">
                <SafeImage
                  src={PHOTOS.frustratedLaptop}
                  alt={t.hero.collageCaptions.frustrated}
                  eager
                  className="h-44 sm:h-72 w-full object-cover duotone-photo mix-blend-multiply transition-transform duration-500 group-hover:scale-110"
                />
                <div className="pointer-events-none absolute inset-0 bg-halftone-light opacity-50" />
              </div>
              <span className="absolute top-2.5 left-2.5 z-20 rounded-lg border-2 border-slate-950 bg-[#E8FF00] px-2.5 py-0.5 text-xs font-extrabold text-slate-950 -rotate-2 whitespace-nowrap shadow-[2px_2px_0px_#09090b]">
                😡 {t.hero.collageCaptions.frustrated}
              </span>
            </div>

            {/* Center Morphing Blob Double-Exposure Photo */}
            <div
              style={{
                transform: `translate3d(${pointer.x * -0.35}px, ${scrollY * 0.08}px, 0)`,
                transition: 'transform 0.2s ease-out',
              }}
              className="col-span-6 sm:col-span-4 relative z-10 sm:mt-4"
            >
              <div className="relative mx-auto w-full max-w-[172px] sm:max-w-[272px] aspect-square">
                <div className="relative h-full w-full overflow-hidden clip-blob-a border-2 border-slate-950 bg-gradient-to-tr from-violet-600 via-fuchsia-500 to-sky-400 sticker-shadow group">
                  <SafeImage
                    src={PHOTOS.digitalBanking}
                    alt={t.hero.collageCaptions.mobile}
                    eager
                    className="h-full w-full object-cover duotone-photo mix-blend-screen opacity-90 transition-transform duration-500 group-hover:scale-110"
                  />
                  <SafeImage
                    src={PHOTOS.fintechCity}
                    alt={t.hero.collageCaptions.city}
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-overlay"
                  />
                </div>
                {/* Placed outside clip-blob-a and at top so it is NEVER clipped or covered by SIGNAL */}
                <span className="absolute -top-2 right-0 sm:top-2 sm:right-2 z-20 rounded-lg border-2 border-slate-950 bg-white px-2.5 py-0.5 text-xs font-extrabold text-slate-950 rotate-3 whitespace-nowrap shadow-[2px_2px_0px_#09090b]">
                  😤 {t.hero.collageCaptions.mobile}
                </span>
              </div>
            </div>

            {/* Right Torn-Edge & Star Cut-Out Cluster */}
            <div
              style={{
                transform: `translate3d(${pointer.x * 0.55}px, ${scrollY * -0.12}px, 0) rotate(2deg)`,
                transition: 'transform 0.2s ease-out',
              }}
              className="col-span-12 sm:col-span-4 relative z-10 mt-2 sm:mt-0 flex items-center justify-center sm:justify-end gap-2"
            >
              <div className="relative w-52 sm:w-64">
                <div className="relative overflow-hidden clip-torn-card border-2 border-slate-950 bg-sky-400 sticker-shadow group">
                  <SafeImage
                    src={PHOTOS.startupTeam}
                    alt={t.hero.collageCaptions.team}
                    eager
                    className="h-40 sm:h-60 w-full object-cover duotone-photo mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-halftone opacity-35" />
                </div>
                <span className="absolute -top-2 left-2 z-20 rounded-lg border-2 border-slate-950 bg-emerald-300 px-2.5 py-0.5 text-xs font-extrabold text-slate-950 -rotate-3 whitespace-nowrap shadow-[2px_2px_0px_#09090b]">
                  {t.hero.collageCaptions.team}
                </span>
              </div>

              {/* Star-cropped portrait sticker */}
              <div className="relative -ml-8 mt-14 sm:mt-20 h-24 w-24 sm:h-32 sm:w-32 shrink-0 drop-shadow-[4px_5px_0px_#09090b] animate-drift-2">
                <div className="h-full w-full overflow-hidden clip-star bg-amber-400">
                  <SafeImage
                    src={PHOTOS.leadAnalyst}
                    alt={t.hero.collageCaptions.analyst}
                    className="h-full w-full object-cover mix-blend-multiply contrast-125"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Floating Parallax Stat Stickers */}
          <div
            style={{
              transform: `translate3d(${pointer.x * 0.8}px, ${pointer.y * 0.7}px, 0)`,
              transition: 'transform 0.2s ease-out',
            }}
            className="pointer-events-none hidden md:block absolute top-14 left-6 z-30 animate-drift-1 -rotate-6"
          >
            <StarburstSeal
              label={`${totalComplaints}`}
              sublabel={t.polish.heroBubbles.complaints}
              className="bg-[#E8FF00] text-slate-950"
            />
          </div>

          <div
            style={{
              transform: `translate3d(${pointer.x * -0.7}px, ${pointer.y * 0.8}px, 0)`,
              transition: 'transform 0.2s ease-out',
            }}
            className="pointer-events-none hidden md:block absolute top-12 right-12 z-30 animate-drift-3 rotate-6"
          >
            <StarburstSeal
              label={`😡${frustrationPct}%`}
              sublabel={t.polish.heroBubbles.frustration}
              className="bg-rose-500 text-white"
            />
          </div>

          <div
            style={{
              transform: `translate3d(${pointer.x * 0.6}px, ${pointer.y * -0.5}px, 0)`,
              transition: 'transform 0.2s ease-out',
            }}
            className="pointer-events-none hidden md:block absolute bottom-32 right-1/3 z-30 animate-drift-2 -rotate-3"
          >
            <div className="rounded-2xl border-2 border-slate-950 bg-sky-300 px-3.5 py-2 text-center sticker-shadow">
              <span className="font-mono-num text-xl font-extrabold text-slate-950 block leading-none">
                {themeCount}
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-950">
                {t.polish.heroBubbles.themes}
              </span>
            </div>
          </div>

          {/* GIANT POSTER TITLE + ENTER + TAKE SURVEY CTAs (zero label clipping on mobile or desktop) */}
          <div className="relative z-30 mt-2 sm:-mt-6 flex flex-col items-start justify-end gap-5">
            <div className="relative w-full">
              <h1
                style={{
                  transform: `translate3d(${scrollY * -0.1}px, 0, 0)`,
                }}
                className="font-display text-[3.4rem] leading-[0.9] font-extrabold tracking-tighter text-slate-950 sm:text-[6.8rem] lg:text-[9.8rem] select-none drop-shadow-[0_6px_0_rgba(255,255,255,0.92)]"
              >
                <span className="inline-block bg-[#E8FF00]/95 px-3 py-1 border-4 border-slate-950 shadow-[8px_8px_0px_#7C3AED]">
                  <SplitPosterText text={t.hero.title} />
                </span>
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-5">
              {/* HERO ENTER CTA */}
              <MagneticButton
                demoTarget="hero-register"
                onClick={() => (activeTeam ? onNavigate('radar') : onOpenRegister())}
                className="group inline-flex items-center gap-2.5 rounded-3xl border-4 border-slate-950 bg-gradient-to-r from-[#FF3366] via-violet-600 to-sky-500 px-6 py-3.5 sm:px-9 sm:py-5 text-xl sm:text-3xl font-extrabold tracking-tight text-white shadow-[6px_7px_0px_#09090b] hover:shadow-[10px_11px_0px_#E8FF00] transition-shadow whitespace-nowrap shrink-0"
              >
                <span>{activeTeam ? t.actions.openRadar : t.actions.register}</span>
                <ArrowUpRight className="h-6 w-6 sm:h-8 sm:w-8 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </MagneticButton>

              {/* HERO TAKE SURVEY CTA */}
              <MagneticButton
                onClick={onOpenSurvey}
                className="group relative inline-flex items-center gap-2.5 rounded-3xl border-4 border-slate-950 bg-[#E8FF00] px-5 py-3.5 sm:px-7 sm:py-5 text-base sm:text-2xl font-extrabold tracking-tight text-slate-950 shadow-[6px_7px_0px_#09090b] hover:bg-emerald-300 hover:shadow-[10px_11px_0px_#FF3366] transition-all whitespace-nowrap shrink-0"
              >
                <span className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-xl border-2 border-slate-950 bg-[#FF3366] text-white transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                  <ClipboardList className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
                <span>{t.actions.takeSurvey}</span>
                <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-violet-700 animate-pulse" />
              </MagneticButton>

              <HandDrawnArrow className="hidden lg:block h-12 w-20 text-violet-700 -rotate-12" />

              <p className="rounded-2xl border-2 border-slate-950 bg-white/95 px-4 py-2 font-display text-sm sm:text-base font-extrabold text-slate-950 sticker-shadow">
                {t.hero.subtitle}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Continuous Avant-Garde Marquee Ribbon */}
      <MarqueeRibbon text={t.hero.marquee} />
    </section>
  );
}
