import { CSSProperties, FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  KeyRound,
  Lock,
  PartyPopper,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PHOTOS } from '../data/complaints.ts';
import { Language, translations } from '../i18n/translations.ts';
import {
  joinTeamByCode,
  readJoinGuard,
  recordFailedJoinAttempt,
  registerTeamWorkspace,
  resetJoinGuard,
  TeamWorkspaceData,
} from '../utils/teamStorage.ts';
import { SafeImage } from './SafeImage.tsx';

export type AccessModalMode = 'register' | 'join';

interface TeamAccessModalProps {
  isOpen: boolean;
  initialMode: AccessModalMode;
  onClose: () => void;
  onTeamAuthenticated: (workspace: TeamWorkspaceData, goToAnalyze: boolean) => void;
  lang: Language;
  demoStepCommand?: 'fill-and-submit' | 'copy-code' | 'enter-workspace' | null;
}

const CONFETTI_PIECES = Array.from({ length: 30 }, (_, i) => {
  const colors = ['#FF5E7E', '#FFB800', '#10B981', '#0EA5E9', '#7C3AED', '#EC4899'];
  const left = 4 + ((i * 37) % 92);
  const txEnd = (i % 2 === 0 ? 1 : -1) * (18 + ((i * 11) % 60));
  const rot = (i % 2 === 0 ? 1 : -1) * (320 + ((i * 45) % 360));
  const dur = 1.6 + (i % 5) * 0.25;
  const delay = (i % 6) * 0.08;
  return {
    id: i,
    color: colors[i % colors.length],
    style: {
      left: `${left}%`,
      animationDelay: `${delay}s`,
      '--tx-start': '0px',
      '--tx-end': `${txEnd}px`,
      '--rot': `${rot}deg`,
      '--dur': `${dur}s`,
    } as CSSProperties,
  };
});

export function TeamAccessModal({
  isOpen,
  initialMode,
  onClose,
  onTeamAuthenticated,
  lang,
  demoStepCommand,
}: TeamAccessModalProps) {
  const t = translations[lang];
  const [mode, setMode] = useState<AccessModalMode>(initialMode);

  // Register state
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState<string>(t.teamAccess.register.industries[0]);
  const [regError, setRegError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [createdResult, setCreatedResult] = useState<{
    plainCode: string;
    workspace: TeamWorkspaceData;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Join state
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [isJoining, setIsJoining] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);

  // Sync mode & guard state whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setRegError('');
    setJoinError('');
    setCopied(false);

    const guard = readJoinGuard();
    setFailedAttempts(guard.failedAttempts);
    if (guard.lockedUntil > Date.now()) {
      setLockSecondsLeft(Math.ceil((guard.lockedUntil - Date.now()) / 1000));
    } else {
      setLockSecondsLeft(0);
    }
  }, [isOpen, initialMode]);

  // Keep industry default synced with active language if untouched
  useEffect(() => {
    setIndustry(t.teamAccess.register.industries[0]);
  }, [lang, t.teamAccess.register.industries]);

  // 30-second lockout live countdown ticker
  useEffect(() => {
    if (lockSecondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      const guard = readJoinGuard();
      if (guard.lockedUntil <= Date.now()) {
        setLockSecondsLeft(0);
        setFailedAttempts(0);
        setJoinError('');
      } else {
        setLockSecondsLeft(Math.ceil((guard.lockedUntil - Date.now()) / 1000));
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [lockSecondsLeft]);

  // Auto Demo choreography inside modal
  useEffect(() => {
    if (!isOpen || !demoStepCommand) return;

    if (demoStepCommand === 'fill-and-submit') {
      const demoName = lang === 'ka' ? 'ავრორა ფინტექ დემო' : 'Aurora Fintech Demo';
      setMode('register');
      setCompanyName(demoName);
      const timer = window.setTimeout(async () => {
        const result = await registerTeamWorkspace({
          companyName: demoName,
          industry: t.teamAccess.register.industries[0],
        });
        setCreatedResult(result);
      }, 650);
      return () => window.clearTimeout(timer);
    }

    if (demoStepCommand === 'copy-code' && createdResult) {
      setCopied(true);
      try {
        navigator.clipboard?.writeText(createdResult.plainCode);
      } catch {
        // Ignore clipboard errors in headless demo
      }
    }

    if (demoStepCommand === 'enter-workspace' && createdResult) {
      const workspace = createdResult.workspace;
      setCreatedResult(null);
      setCompanyName('');
      setCopied(false);
      onClose();
      onTeamAuthenticated(workspace, true);
    }
  }, [demoStepCommand, isOpen, createdResult, lang, t.teamAccess.register.industries, onClose, onTeamAuthenticated]);

  if (!isOpen) return null;

  const isLockedOut = lockSecondsLeft > 0;

  const handleClose = () => {
    setCreatedResult(null);
    setCompanyName('');
    setJoinCode('');
    setRegError('');
    setJoinError('');
    setCopied(false);
    onClose();
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) {
      setRegError(t.teamAccess.register.errors.companyRequired);
      return;
    }
    if (!industry.trim()) {
      setRegError(t.teamAccess.register.errors.industryRequired);
      return;
    }

    setRegError('');
    setIsRegistering(true);
    try {
      const result = await registerTeamWorkspace({
        companyName: companyName.trim(),
        industry: industry.trim(),
      });
      setCreatedResult(result);
    } finally {
      setIsRegistering(false);
    }
  };

  const handleCopyCode = async () => {
    if (!createdResult) return;
    try {
      await navigator.clipboard.writeText(createdResult.plainCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = createdResult.plainCode;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleEnterCreatedWorkspace = () => {
    if (!createdResult) return;
    const workspace = createdResult.workspace;
    handleClose();
    onTeamAuthenticated(workspace, true);
  };

  const handleJoinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLockedOut) return;

    if (!joinCode.trim()) {
      setJoinError(t.teamAccess.join.errors.empty);
      setShakeTrigger((n) => n + 1);
      return;
    }

    setIsJoining(true);
    try {
      const workspace = await joinTeamByCode(joinCode);
      if (workspace) {
        resetJoinGuard();
        setFailedAttempts(0);
        setJoinError('');
        handleClose();
        onTeamAuthenticated(workspace, true);
      } else {
        const nextGuard = recordFailedJoinAttempt();
        setFailedAttempts(nextGuard.failedAttempts);
        setShakeTrigger((n) => n + 1);
        if (nextGuard.lockedUntil > Date.now()) {
          setLockSecondsLeft(Math.ceil((nextGuard.lockedUntil - Date.now()) / 1000));
          setJoinError('');
        } else {
          const remaining = Math.max(0, 5 - nextGuard.failedAttempts);
          setJoinError(
            `${t.teamAccess.join.errors.wrongCode} (${remaining} ${t.teamAccess.join.errors.attemptsRemaining})`
          );
        }
      }
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-access-title"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-[2rem] border-2 border-slate-950 bg-white sticker-shadow animate-modal-spring">
        {/* Photo Header Banner */}
        <div className="relative h-32 overflow-hidden border-b-2 border-slate-950 bg-violet-700">
          <SafeImage
            src={PHOTOS.startupTeam}
            alt={t.brand}
            className="h-full w-full object-cover duotone-photo opacity-35 mix-blend-multiply"
          />
          <div className="pointer-events-none absolute inset-0 bg-halftone-light opacity-35" />
          <button
            type="button"
            onClick={handleClose}
            aria-label={t.actions.close}
            className="absolute right-4 top-4 rounded-xl border-2 border-slate-950 bg-[#E8FF00] p-1.5 text-slate-950 hover:bg-yellow-300"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-6 right-6 text-white">
            <h2 id="team-access-title" className="font-display text-2xl sm:text-3xl font-extrabold tracking-tighter">
              {createdResult
                ? t.teamAccess.register.success.title
                : mode === 'register'
                ? t.teamAccess.register.title
                : t.teamAccess.join.title}
            </h2>
          </div>
        </div>

        {/* Confetti Layer on Registration Success */}
        {createdResult && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-96 overflow-hidden"
          >
            {CONFETTI_PIECES.map((piece) => (
              <span
                key={piece.id}
                style={{ ...piece.style, backgroundColor: piece.color }}
                className="absolute top-2 h-3 w-2 rounded-sm animate-confetti"
              />
            ))}
          </div>
        )}

        {createdResult ? (
          /* Celebratory Success Screen with Generated Team Code */
          <div className="p-6 sm:p-7 space-y-5 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-lg">
              <PartyPopper className="h-7 w-7" />
            </div>

            <div>
              <p className="text-xs font-bold text-slate-500">
                {createdResult.workspace.companyName} · {createdResult.workspace.industry}
              </p>
              <p className="mt-2 text-xs font-bold text-violet-700">
                {t.teamAccess.register.success.codeLabel}
              </p>

              <div className="mt-2 rounded-2xl border-2 border-violet-200 bg-gradient-to-br from-violet-50 via-rose-50/60 to-amber-50/70 px-5 py-4 shadow-inner">
                <span className="font-mono-num text-2xl sm:text-3xl font-extrabold tracking-widest text-slate-900 select-all">
                  {createdResult.plainCode}
                </span>
              </div>
            </div>

            <button
              type="button"
              data-demo-target="demo-copy-code"
              onClick={handleCopyCode}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-violet-300 bg-white px-5 py-3.5 text-base font-extrabold text-violet-800 shadow-sm hover:bg-violet-50 btn-joy"
            >
              {copied ? (
                <>
                  <Check className="h-5 w-5 text-emerald-600" />
                  <span className="text-emerald-700">{t.teamAccess.register.success.copiedBtn}</span>
                </>
              ) : (
                <>
                  <Copy className="h-5 w-5 text-violet-600" />
                  <span>{t.teamAccess.register.success.copyBtn}</span>
                </>
              )}
            </button>

            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-left">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <p className="text-xs sm:text-sm font-semibold text-amber-900">
                {t.teamAccess.register.success.warning}
              </p>
            </div>

            <button
              type="button"
              data-demo-target="demo-enter-workspace"
              onClick={handleEnterCreatedWorkspace}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 via-violet-600 to-sky-500 px-5 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg btn-joy"
            >
              <span>{t.teamAccess.register.success.enterBtn}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="p-6 sm:p-7">
            {/* Segmented Mode Tabs: Register Team | Join with Team Code */}
            <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1.5">
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`rounded-xl py-2 text-xs sm:text-sm font-bold transition-all ${
                  mode === 'register'
                    ? 'bg-white text-violet-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.teamAccess.tabs.register}
              </button>
              <button
                type="button"
                onClick={() => setMode('join')}
                className={`rounded-xl py-2 text-xs sm:text-sm font-bold transition-all ${
                  mode === 'join'
                    ? 'bg-white text-violet-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.teamAccess.tabs.join}
              </button>
            </div>

            {mode === 'register' ? (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <p className="text-sm text-slate-600">{t.teamAccess.register.subtitle}</p>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.teamAccess.register.companyLabel}
                  </label>
                  <input
                    type="text"
                    data-demo-target="demo-company-input"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder={t.teamAccess.register.companyPlaceholder}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.teamAccess.register.industryLabel}
                  </label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-400 focus:outline-none"
                  >
                    {t.teamAccess.register.industries.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>

                {regError && (
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-600">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{regError}</span>
                  </p>
                )}

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t.actions.cancel}
                  </button>
                  <button
                    type="submit"
                    data-demo-target="demo-register-submit"
                    disabled={isRegistering}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 via-violet-600 to-sky-500 px-5 py-2.5 text-sm font-bold text-white shadow-md btn-joy disabled:opacity-60"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>{t.teamAccess.register.submitBtn}</span>
                  </button>
                </div>
              </form>
            ) : (
              <form
                key={shakeTrigger}
                onSubmit={handleJoinSubmit}
                className={`space-y-4 ${shakeTrigger > 0 && (joinError || isLockedOut) ? 'animate-shake' : ''}`}
              >
                <p className="text-sm text-slate-600">{t.teamAccess.join.subtitle}</p>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.teamAccess.join.codeLabel}
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-500" />
                    <input
                      type="text"
                      value={joinCode}
                      disabled={isLockedOut || isJoining}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      placeholder={t.teamAccess.join.codePlaceholder}
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 font-mono-num text-sm sm:text-base font-bold tracking-wider text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100 disabled:bg-slate-100 disabled:text-slate-400"
                    />
                  </div>
                </div>

                {isLockedOut ? (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700">
                    <Lock className="h-4 w-4 shrink-0" />
                    <span>
                      {t.teamAccess.join.errors.lockedOut}{' '}
                      <span className="font-mono-num">{lockSecondsLeft}</span>{' '}
                      {t.teamAccess.join.errors.secondsSuffix}
                    </span>
                  </div>
                ) : joinError ? (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{joinError}</span>
                  </div>
                ) : failedAttempts > 0 ? (
                  <p className="text-xs font-medium text-amber-700 font-mono-num">
                    {5 - failedAttempts} {t.teamAccess.join.errors.attemptsRemaining}
                  </p>
                ) : null}

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t.actions.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={isLockedOut || isJoining}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-5 py-2.5 text-sm font-bold text-white shadow-md btn-joy disabled:opacity-50"
                  >
                    <KeyRound className="h-4 w-4" />
                    <span>{t.teamAccess.join.submitBtn}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
