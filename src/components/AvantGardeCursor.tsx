import { useEffect, useRef, useState } from 'react';

interface AvantGardeCursorProps {
  disabled?: boolean;
}

export function AvantGardeCursor({ disabled = false }: AvantGardeCursorProps) {
  const [enabled, setEnabled] = useState(false);
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const mainRef = useRef<HTMLDivElement | null>(null);
  const trail1Ref = useRef<HTMLDivElement | null>(null);
  const trail2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || disabled) {
      setEnabled(false);
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;

    if (prefersReduced || isCoarse) {
      setEnabled(false);
      return;
    }

    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let trail1X = -100;
    let trail1Y = -100;
    let trail2X = -100;
    let trail2Y = -100;
    let rafId = 0;

    const interactiveSelector =
      'button, a, select, input, textarea, [role="button"], [data-cursor-grow]';

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(target?.closest(interactiveSelector));
      setHoverInteractive(isInteractive);
    };

    const onMouseDown = () => setIsPressed(true);
    const onMouseUp = () => setIsPressed(false);
    const onMouseLeave = () => {
      targetX = -100;
      targetY = -100;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.34;
      currentY += (targetY - currentY) * 0.34;
      trail1X += (currentX - trail1X) * 0.22;
      trail1Y += (currentY - trail1Y) * 0.22;
      trail2X += (trail1X - trail2X) * 0.18;
      trail2Y += (trail1Y - trail2Y) * 0.18;

      if (mainRef.current) {
        mainRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      if (trail1Ref.current) {
        trail1Ref.current.style.transform = `translate3d(${trail1X}px, ${trail1Y}px, 0)`;
      }
      if (trail2Ref.current) {
        trail2Ref.current.style.transform = `translate3d(${trail2X}px, ${trail2Y}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    document.addEventListener('mouseleave', onMouseLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [disabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      {/* Soft trailing orbs */}
      <div
        ref={trail2Ref}
        className="fixed left-0 top-0 -ml-2 -mt-2 h-4 w-4 rounded-full bg-sky-400/35 blur-[2px]"
      />
      <div
        ref={trail1Ref}
        className="fixed left-0 top-0 -ml-3 -mt-3 h-6 w-6 rounded-full bg-rose-500/35 blur-[1px]"
      />

      {/* Main reactive cursor ring */}
      <div
        ref={mainRef}
        className="fixed left-0 top-0"
      >
        <div
          className={`-translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-150 ease-out flex items-center justify-center ${
            hoverInteractive
              ? 'h-12 w-12 border-2 border-violet-600 bg-yellow-300/30 shadow-[0_0_24px_rgba(124,58,237,0.55)] backdrop-blur-[1px]'
              : 'h-6 w-6 border-2 border-slate-900 bg-rose-500/20'
          } ${isPressed ? 'scale-75' : 'scale-100'}`}
        >
          <span
            className={`rounded-full transition-all duration-150 ${
              hoverInteractive ? 'h-2 w-2 bg-rose-500' : 'h-1.5 w-1.5 bg-slate-900'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
