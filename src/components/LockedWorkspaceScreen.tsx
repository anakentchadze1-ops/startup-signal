import { KeyRound, Lock, ShieldPlus } from 'lucide-react';
import { PHOTOS } from '../data/complaints.ts';
import { Language, translations } from '../i18n/translations.ts';
import { MagneticButton, SplitPosterText } from './AvantGardeArt.tsx';
import { SafeImage } from './SafeImage.tsx';

interface LockedWorkspaceScreenProps {
  lang: Language;
  onEnterCode: () => void;
  onRegisterTeam: () => void;
}

export function LockedWorkspaceScreen({
  lang,
  onEnterCode,
  onRegisterTeam,
}: LockedWorkspaceScreenProps) {
  const t = translations[lang];

  return (
    <section className="relative overflow-hidden bg-[#FAF9FF] bg-grain py-14 sm:py-20 animate-tab-in">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-10 h-72 w-72 rounded-full bg-rose-400/30 blur-3xl animate-blob-1"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-10 h-80 w-80 rounded-full bg-violet-500/30 blur-3xl animate-blob-2"
      />

      <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-[2.5rem] border-2 border-slate-950 bg-white sticker-shadow">
          <div className="relative h-52 overflow-hidden border-b-2 border-slate-950 bg-violet-700">
            <SafeImage
              src={PHOTOS.fintechCity}
              alt={t.teamAccess.lockScreen.title}
              className="h-full w-full object-cover duotone-photo opacity-35 mix-blend-multiply"
            />
            <div className="pointer-events-none absolute inset-0 bg-halftone-light opacity-35" />
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-slate-950 bg-[#E8FF00] text-slate-950 sticker-shadow animate-lock-float -rotate-3">
                <Lock className="h-8 w-8" />
              </div>
              <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold tracking-tighter">
                <SplitPosterText text={t.teamAccess.lockScreen.title} />
              </h1>
            </div>
          </div>

          <div className="p-7 sm:p-10 text-center space-y-6">
            <p className="font-mono-num text-sm font-extrabold text-slate-800">
              {t.teamAccess.lockScreen.subtitle}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <MagneticButton
                onClick={onEnterCode}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-950 bg-[#E8FF00] px-6 py-3.5 text-sm sm:text-base font-extrabold text-slate-950 sticker-shadow whitespace-nowrap shrink-0"
              >
                <KeyRound className="h-4 w-4" />
                <span>{t.teamAccess.lockScreen.enterCodeBtn}</span>
              </MagneticButton>

              <MagneticButton
                onClick={onRegisterTeam}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-950 bg-violet-600 px-6 py-3.5 text-sm sm:text-base font-extrabold text-white sticker-shadow whitespace-nowrap shrink-0"
              >
                <ShieldPlus className="h-4 w-4" />
                <span>{t.teamAccess.lockScreen.registerBtn}</span>
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
