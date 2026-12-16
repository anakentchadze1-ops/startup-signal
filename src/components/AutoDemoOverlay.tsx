import { useEffect, useState } from 'react';
import { Square } from 'lucide-react';
import { Language, translations } from '../i18n/translations.ts';

export interface AutoDemoOverlayProps {
  active: boolean;
  lang: Language;
  stepNumber: number;
  totalSteps: number;
  caption: string;
  targetSelector: string | null;
  clicking: boolean;
  onStop: () => void;
}

export function AutoDemoOverlay({
  active,
  lang,
  stepNumber,
  totalSteps,
  caption,
  targetSelector,
  clicking,
  onStop,
}: AutoDemoOverlayProps) {
  const t = translations[lang];
  const [pos, setPos] = useState({ x: 240, y: 220 });

  useEffect(() => {
    if (!active) return;

    const updatePosition = () => {
      if (targetSelector) {
        const el = document.querySelector(targetSelector) as HTMLElement | null;
        if (el) {
          const rect = el.getBoundingClientRect();
          setPos({
            x: Math.max(24, Math.min(window.innerWidth - 36, rect.left + rect.width * 0.52)),
            y: Math.max(24, Math.min(window.innerHeight - 36, rect.top + rect.height * 0.55)),
          });
          return;
        }
      }
      setPos({
        x: Math.round(window.innerWidth * 0.5),
        y: Math.round(window.innerHeight * 0.42),
      });
    };

    updatePosition();
    const timer = window.setTimeout(updatePosition, 90);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [active, targetSelector, caption]);

  if (!active) return null;

  return (
    <>
      {/* Visible Animated Presenter Cursor */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${clicking ? 0.85 : 1})`,
          transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="pointer-events-none fixed left-0 top-0 z-[70]"
      >
        {/* Glowing ripple on click */}
        {clicking && (
          <span className="absolute -left-4 -top-4 h-10 w-10 rounded-full border-2 border-rose-500 bg-rose-400/25 animate-cursor-ripple" />
        )}

        <svg
          width="34"
          height="34"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_6px_12px_rgba(124,58,237,0.45)]"
        >
          <path
            d="M5 3L26 14.5L16.2 17.8L12.5 27.5L5 3Z"
            fill="url(#demoCursorGrad)"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id="demoCursorGrad" x1="5" y1="3" x2="26" y2="27" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF5E7E" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Floating Presenter Caption Bar */}
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-5 left-1/2 z-[65] w-[92vw] max-w-2xl -translate-x-1/2 rounded-3xl border border-violet-400/40 bg-slate-950/92 px-5 py-4 text-white shadow-2xl backdrop-blur-md animate-toast-in"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300 font-mono-num">
              <span>
                {t.polish.autoDemo.stepPrefix} {stepNumber}/{totalSteps}
              </span>
            </div>
            <p className="text-sm sm:text-base font-semibold leading-snug text-white">
              {caption}
            </p>
          </div>

          <button
            type="button"
            onClick={onStop}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-600 transition-colors whitespace-nowrap shrink-0"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span>{t.polish.autoDemo.stopBtn}</span>
          </button>
        </div>
      </div>
    </>
  );
}
