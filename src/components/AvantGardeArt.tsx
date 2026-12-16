import { ReactNode, useRef, useState } from 'react';

export function SplitPosterText({
  text,
  className = '',
  delayStepMs = 38,
}: {
  text: string;
  className?: string;
  delayStepMs?: number;
}) {
  const chars = Array.from(text);

  return (
    <span aria-label={text} className={`inline-flex flex-wrap ${className}`}>
      {chars.map((char, index) => (
        <span
          key={`${char}-${index}`}
          aria-hidden="true"
          style={{ animationDelay: `${index * delayStepMs}ms` }}
          className="inline-block animate-letter-rise"
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}

export function MarqueeRibbon({
  text,
  reverse = false,
  className = 'bg-slate-950 text-[#E8FF00] border-y-2 border-slate-950',
}: {
  text: string;
  reverse?: boolean;
  className?: string;
}) {
  const repeated = `${text}${text}${text}${text}`;

  return (
    <div
      aria-hidden="true"
      className={`relative w-full overflow-hidden py-2.5 select-none ${className}`}
    >
      <div
        className={`flex w-max whitespace-nowrap font-display text-xs sm:text-sm font-extrabold uppercase tracking-[0.24em] ${
          reverse ? 'animate-marquee-reverse' : 'animate-marquee'
        }`}
      >
        <span className="pr-4">{repeated}</span>
        <span className="pr-4">{repeated}</span>
      </div>
    </div>
  );
}

export function MagneticButton({
  children,
  onClick,
  className = '',
  type = 'button',
  disabled = false,
  ariaLabel,
  title,
  demoTarget,
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  ariaLabel?: string;
  title?: string;
  demoTarget?: string;
}) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    setOffset({
      x: Math.max(-12, Math.min(12, dx)),
      y: Math.max(-10, Math.min(10, dy)),
    });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      aria-label={ariaLabel}
      title={title}
      data-demo-target={demoTarget}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition: offset.x === 0 && offset.y === 0 ? 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)' : 'transform 0.08s linear',
      }}
      className={className}
    >
      {children}
    </button>
  );
}

export function ZigzagDivider({
  fill = '#FFFFFF',
  className = 'h-7 sm:h-10 w-full',
}: {
  fill?: string;
  className?: string;
}) {
  return (
    <div className="pointer-events-none w-full overflow-hidden leading-none" aria-hidden="true">
      <svg
        viewBox="0 0 1200 40"
        preserveAspectRatio="none"
        className={className}
        fill="none"
      >
        <path
          d="M0 40V16L40 0L80 28L120 4L160 32L200 6L240 28L280 2L320 30L360 8L400 28L440 2L480 30L520 6L560 32L600 4L640 28L680 2L720 30L760 8L800 28L840 2L880 30L920 6L960 32L1000 4L1040 28L1080 2L1120 30L1160 8L1200 26V40H0Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}

export function HandDrawnArrow({ className = 'h-12 w-20 text-slate-950' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M6 42C28 14 68 12 104 34"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="6 4"
      />
      <path
        d="M90 18L109 36L86 44"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarburstSeal({
  label,
  sublabel,
  className = 'bg-[#E8FF00] text-slate-950',
}: {
  label: string;
  sublabel?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-slate-950 sticker-shadow ${className}`}
    >
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20 animate-spin-slow"
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />
      </svg>
      <span className="font-mono-num text-2xl font-extrabold leading-none">{label}</span>
      {sublabel && (
        <span className="mt-0.5 text-[10px] font-extrabold uppercase tracking-wider leading-none">
          {sublabel}
        </span>
      )}
    </div>
  );
}
