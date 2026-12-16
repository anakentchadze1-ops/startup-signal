import { useEffect, useState } from 'react';
import { Language, translations } from '../i18n/translations.ts';
import { SplitPosterText } from './AvantGardeArt.tsx';
import { RadarLogo } from './RadarLogo.tsx';

interface SplashScreenProps {
  lang: Language;
  onComplete: () => void;
}

export function SplashScreen({ lang, onComplete }: SplashScreenProps) {
  const [fading, setFading] = useState(false);
  const t = translations[lang];

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const fadeDelay = prefersReduced ? 100 : 1000;
    const finishDelay = prefersReduced ? 200 : 1450;

    const fadeTimer = window.setTimeout(() => setFading(true), fadeDelay);
    const doneTimer = window.setTimeout(() => onComplete(), finishDelay);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      aria-hidden={fading}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#FAF9FF] bg-grain transition-all duration-500 ease-out ${
        fading ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Morphing avant-garde color orbs */}
      <div className="pointer-events-none absolute -top-24 left-1/5 h-80 w-80 rounded-full bg-rose-400/35 blur-3xl animate-blob-1" />
      <div className="pointer-events-none absolute -bottom-24 right-1/5 h-96 w-96 rounded-full bg-violet-500/30 blur-3xl animate-blob-2" />
      <div className="pointer-events-none absolute top-1/3 right-1/4 h-56 w-56 rounded-full bg-[#E8FF00]/45 blur-3xl animate-blob-3" />

      <div className="relative flex flex-col items-center gap-5 text-center px-6">
        <div className="relative flex items-center justify-center">
          <div className="absolute -inset-4 rounded-full border-2 border-dashed border-slate-950/30 animate-spin-slow" />
          <div className="rounded-3xl border-2 border-slate-950 bg-[#E8FF00] p-5 sticker-shadow -rotate-3">
            <RadarLogo size={78} />
          </div>
        </div>

        <h2 className="font-display text-5xl sm:text-7xl font-extrabold tracking-tighter text-slate-950">
          <SplitPosterText text={t.hero.title} />
        </h2>

        <span className="inline-block -rotate-2 rounded-full border-2 border-slate-950 bg-white px-4 py-1 text-xs font-extrabold uppercase tracking-widest text-slate-950 sticker-shadow">
          {t.polish.splashTagline}
        </span>
      </div>
    </div>
  );
}
