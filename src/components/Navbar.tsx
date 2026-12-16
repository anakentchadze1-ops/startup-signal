import { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Download,
  KeyRound,
  Lock,
  LogOut,
  Menu,
  MoreHorizontal,
  X,
} from 'lucide-react';
import { Language, translations } from '../i18n/translations.ts';
import { TeamWorkspaceData } from '../utils/teamStorage.ts';
import { MagneticButton } from './AvantGardeArt.tsx';
import { RadarLogo } from './RadarLogo.tsx';

export type ActiveTab = 'overview' | 'radar' | 'ask' | 'evaluation' | 'survey';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
  activeTeam: TeamWorkspaceData | null;
  onOpenRegister: () => void;
  onOpenJoin: () => void;
  onLeaveWorkspace: () => void;
  onExportReport: () => void;
}

export function Navbar({
  activeTab,
  onTabChange,
  lang,
  onLangChange,
  activeTeam,
  onOpenRegister,
  onOpenJoin,
  onLeaveWorkspace,
  onExportReport,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const t = translations[lang];

  const navItems: Array<{ id: ActiveTab; label: string; locked: boolean }> = [
    { id: 'overview', label: t.nav.overview, locked: false },
    { id: 'radar', label: t.nav.radar, locked: !activeTeam },
    { id: 'ask', label: t.nav.ask, locked: false },
    { id: 'evaluation', label: t.nav.evaluation, locked: !activeTeam },
    { id: 'survey', label: t.nav.survey, locked: !activeTeam },
  ];

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handleSelect = (id: ActiveTab) => {
    onTabChange(id);
    setMobileOpen(false);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b-2 border-slate-950 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 lg:gap-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="flex items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-lg shrink-0 group"
        >
          <div className="transition-transform duration-300 group-hover:rotate-12">
            <RadarLogo size={30} />
          </div>
          <span className="font-display text-lg sm:text-xl font-extrabold tracking-tighter text-slate-950 whitespace-nowrap shrink-0">
            {t.brand}
          </span>
        </button>

        {/* Clean Desktop Tabs */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-6" aria-label="Primary">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-demo-target={`nav-${item.id}`}
                onClick={() => handleSelect(item.id)}
                className={`relative inline-flex items-center gap-1.5 px-2 py-1 text-sm font-extrabold whitespace-nowrap shrink-0 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded ${
                  isActive
                    ? 'text-violet-700'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {item.locked && (
                  <Lock className="h-3.5 w-3.5 text-rose-500 shrink-0" aria-hidden="true" />
                )}
                <span>{item.label}</span>
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-1 rounded-full bg-gradient-to-r from-[#FF3366] via-violet-600 to-[#0EA5E9] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Clean Controls: EN|KA, Small Menu (Code & Export), One Enter (or Team Badge) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Small Dropdown Menu for Code & Export */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="More options"
              className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border-2 border-slate-950 bg-white text-slate-950 hover:bg-[#E8FF00] transition-colors"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-44 rounded-2xl border-2 border-slate-950 bg-white p-1.5 sticker-shadow animate-fade-up z-50"
              >
                {!activeTeam && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenJoin();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-extrabold text-slate-950 hover:bg-sky-200 transition-colors"
                  >
                    <KeyRound className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.actions.joinWithCode}</span>
                  </button>
                )}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onExportReport();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-extrabold text-slate-950 hover:bg-emerald-200 transition-colors"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.actions.exportReport}</span>
                </button>
              </div>
            )}
          </div>

          {/* EN | KA Switcher */}
          <div
            className="flex items-center rounded-xl border-2 border-slate-950 bg-slate-100 p-0.5"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => onLangChange('en')}
              className={`px-2 py-1 text-xs font-extrabold rounded-lg transition-all whitespace-nowrap shrink-0 ${
                lang === 'en'
                  ? 'bg-slate-950 text-[#E8FF00]'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLangChange('ka')}
              className={`px-2 py-1 text-xs font-extrabold rounded-lg transition-all whitespace-nowrap shrink-0 ${
                lang === 'ka'
                  ? 'bg-slate-950 text-[#E8FF00]'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              KA
            </button>
          </div>

          {/* One Enter Button or Active Team Badge */}
          {activeTeam ? (
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <div
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-950 bg-emerald-300 px-3 py-1.5 text-xs font-extrabold text-slate-950 max-w-[140px]"
                title={`${activeTeam.companyName} · ${activeTeam.industry}`}
              >
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{activeTeam.companyName}</span>
              </div>
              <button
                type="button"
                onClick={onLeaveWorkspace}
                className="inline-flex items-center gap-1 rounded-xl border-2 border-slate-950 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-rose-500 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t.actions.leaveWorkspace}</span>
              </button>
            </div>
          ) : (
            <MagneticButton
              onClick={onOpenRegister}
              className="hidden sm:inline-flex items-center justify-center rounded-xl border-2 border-slate-950 bg-violet-600 px-4 py-1.5 text-xs sm:text-sm font-extrabold text-white shadow-[3px_3px_0px_#09090b] hover:bg-rose-500 whitespace-nowrap shrink-0"
            >
              {t.actions.register}
            </MagneticButton>
          )}

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setMobileOpen((prev) => !prev);
            }}
            aria-label="Toggle menu"
            className="inline-flex md:hidden items-center justify-center rounded-xl border-2 border-slate-950 p-1.5 text-slate-950 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t-2 border-slate-950 bg-white px-4 py-3 space-y-1.5 animate-tab-in">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex w-full items-center justify-between text-left rounded-xl px-3.5 py-2.5 text-sm font-extrabold transition-colors ${
                  isActive
                    ? 'bg-[#E8FF00] text-slate-950 border-2 border-slate-950'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{item.label}</span>
                {item.locked && <Lock className="h-3.5 w-3.5 text-rose-500" />}
              </button>
            );
          })}

          {activeTeam ? (
            <div className="pt-2 space-y-2 border-t border-slate-200">
              <div className="flex items-center gap-2 rounded-xl border-2 border-slate-950 bg-emerald-300 px-3.5 py-2 text-xs font-extrabold text-slate-950">
                <Building2 className="h-4 w-4 shrink-0" />
                <span className="truncate">{activeTeam.companyName}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onLeaveWorkspace();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-950 bg-rose-500 px-4 py-2.5 text-sm font-extrabold text-white"
              >
                <LogOut className="h-4 w-4" />
                <span>{t.actions.leaveWorkspace}</span>
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenRegister();
                }}
                className="w-full rounded-xl border-2 border-slate-950 bg-violet-600 px-4 py-2.5 text-sm font-extrabold text-white"
              >
                {t.actions.register}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
