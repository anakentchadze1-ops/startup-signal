import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  ComplaintItem,
  EvaluationSample,
  INITIAL_COMPLAINTS,
  INITIAL_EVALUATION_SAMPLES,
  THEMES,
  ThemeId,
} from './data/complaints.ts';
import { Language, translations } from './i18n/translations.ts';
import { downloadIntelligenceReport } from './utils/exportReport.ts';
import {
  appendGuestSurveyResponse,
  hasSubmittedSurveyInBrowser,
  leaveTeamWorkspace,
  loadActiveTeamWorkspace,
  loadGuestSurveyResponses,
  markSurveySubmittedInBrowser,
  saveTeamWorkspace,
  StoredChatTurn,
  SurveyResponse,
  TeamWorkspaceData,
} from './utils/teamStorage.ts';
import { ActiveTab, Navbar } from './components/Navbar.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { OverviewSection } from './components/OverviewSection.tsx';
import { ThemesRadarView } from './components/ThemesRadarView.tsx';
import { AskAgentView } from './components/AskAgentView.tsx';
import { EvaluationView } from './components/EvaluationView.tsx';
import { SurveyResultsView } from './components/SurveyResultsView.tsx';
import { SurveyOverlay } from './components/SurveyOverlay.tsx';
import { AccessModalMode, TeamAccessModal } from './components/TeamAccessModal.tsx';
import { LockedWorkspaceScreen } from './components/LockedWorkspaceScreen.tsx';
import { SplashScreen } from './components/SplashScreen.tsx';
import { AutoDemoOverlay } from './components/AutoDemoOverlay.tsx';
import { AvantGardeCursor } from './components/AvantGardeCursor.tsx';

interface DemoState {
  active: boolean;
  stepNumber: number;
  caption: string;
  targetSelector: string | null;
  clicking: boolean;
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [lang, setLang] = useState<Language>('en');
  const [activeTeam, setActiveTeam] = useState<TeamWorkspaceData | null>(() =>
    loadActiveTeamWorkspace()
  );
  const [guestQaTurns, setGuestQaTurns] = useState<StoredChatTurn[]>([]);
  const [guestSurveyResponses, setGuestSurveyResponses] = useState<SurveyResponse[]>(() =>
    loadGuestSurveyResponses()
  );
  const [surveyOpen, setSurveyOpen] = useState(false);
  const [accessModalOpen, setAccessModalOpen] = useState(false);
  const [accessModalMode, setAccessModalMode] = useState<AccessModalMode>('register');
  const [highlightedComplaintId, setHighlightedComplaintId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);

  // External triggers for Auto Demo choreography
  const [demoModalCmd, setDemoModalCmd] = useState<
    'fill-and-submit' | 'copy-code' | 'enter-workspace' | null
  >(null);
  const [externalScanSignal, setExternalScanSignal] = useState(0);
  const [externalExpandTheme, setExternalExpandTheme] = useState<ThemeId | null>(null);
  const [externalAskTrigger, setExternalAskTrigger] = useState(0);
  const [demoState, setDemoState] = useState<DemoState>({
    active: false,
    stepNumber: 1,
    caption: '',
    targetSelector: null,
    clicking: false,
  });

  const demoTimersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const t = translations[lang];

  const complaints: ComplaintItem[] = activeTeam ? activeTeam.complaints : INITIAL_COMPLAINTS;
  const evaluationSamples: EvaluationSample[] = activeTeam
    ? activeTeam.evaluationSamples
    : INITIAL_EVALUATION_SAMPLES;
  const qaTurns: StoredChatTurn[] = activeTeam ? activeTeam.qaHistory : guestQaTurns;
  const surveyResponses: SurveyResponse[] = activeTeam
    ? (activeTeam.surveyResponses ?? [])
    : guestSurveyResponses;
  const alreadySubmittedSurvey = hasSubmittedSurveyInBrowser(activeTeam?.codeHash ?? null);

  const stats = useMemo(() => {
    const totalComplaints = complaints.length;
    const highSeverityCount = complaints.filter(
      (c) => c.severity === 'critical' || c.severity === 'high'
    ).length;
    const matches = evaluationSamples.filter((s) => s.humanLabel === s.agentLabel).length;
    const accuracyPct =
      evaluationSamples.length > 0 ? (matches / evaluationSamples.length) * 100 : 0;

    return {
      totalComplaints,
      highSeverityCount,
      themeCount: THEMES.length,
      accuracyPct,
    };
  }, [complaints, evaluationSamples]);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const clearDemoTimers = useCallback(() => {
    demoTimersRef.current.forEach((id) => window.clearTimeout(id));
    demoTimersRef.current = [];
  }, []);

  const stopAutoDemo = useCallback(() => {
    clearDemoTimers();
    setDemoModalCmd(null);
    setDemoState((prev) => ({ ...prev, active: false, clicking: false }));
  }, [clearDemoTimers]);

  useEffect(() => {
    return () => {
      clearDemoTimers();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [clearDemoTimers]);

  const startAutoDemo = useCallback(() => {
    clearDemoTimers();
    const caps = translations[lang].polish.autoDemo.captions;

    // Start cleanly from Home so register -> analyze -> ask plays end-to-end
    leaveTeamWorkspace();
    setActiveTeam(null);
    setActiveTab('overview');
    setAccessModalOpen(false);
    setDemoModalCmd(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const schedule = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      demoTimersRef.current.push(id);
    };

    const clickPulse = (ms: number) => {
      schedule(ms, () => setDemoState((s) => ({ ...s, clicking: true })));
      schedule(ms + 280, () => setDemoState((s) => ({ ...s, clicking: false })));
    };

    // Step 1: Open Register Team modal
    setDemoState({
      active: true,
      stepNumber: 1,
      caption: caps.intro,
      targetSelector: '[data-demo-target="hero-register"]',
      clicking: false,
    });
    clickPulse(800);
    schedule(1100, () => {
      setAccessModalMode('register');
      setAccessModalOpen(true);
    });

    // Step 2: Fill company & generate unique Team Code
    schedule(1400, () => {
      setDemoState({
        active: true,
        stepNumber: 2,
        caption: caps.registerFill,
        targetSelector: '[data-demo-target="demo-company-input"]',
        clicking: false,
      });
      setDemoModalCmd('fill-and-submit');
    });
    schedule(1950, () => {
      setDemoState((s) => ({
        ...s,
        targetSelector: '[data-demo-target="demo-register-submit"]',
      }));
    });
    clickPulse(2150);

    // Step 3: Copy Team Code + Enter Analyze Workspace
    schedule(2900, () => {
      setDemoState({
        active: true,
        stepNumber: 3,
        caption: caps.registerCopy,
        targetSelector: '[data-demo-target="demo-copy-code"]',
        clicking: false,
      });
      setDemoModalCmd('copy-code');
      showToast(translations[lang].teamAccess.register.success.copiedBtn);
    });
    clickPulse(3150);
    schedule(3850, () => {
      setDemoState((s) => ({
        ...s,
        targetSelector: '[data-demo-target="demo-enter-workspace"]',
      }));
    });
    clickPulse(4200);
    schedule(4450, () => {
      setDemoModalCmd('enter-workspace');
    });
    schedule(4750, () => {
      setDemoModalCmd(null);
    });

    // Step 4: Click a Theme Bubble to expand its card
    schedule(5300, () => {
      setDemoState({
        active: true,
        stepNumber: 4,
        caption: caps.bubbleClick,
        targetSelector: '[data-demo-target="bubble-p2p-fraud"]',
        clicking: false,
      });
    });
    clickPulse(5950);
    schedule(6150, () => {
      setExternalExpandTheme('p2p-fraud');
      const card = document.getElementById('theme-card-p2p-fraud');
      card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    // Step 5: Scroll up and run 4-step Radar Scan pipeline
    schedule(7400, () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setDemoState({
        active: true,
        stepNumber: 5,
        caption: caps.analyzeRun,
        targetSelector: '[data-demo-target="run-radar-scan"]',
        clicking: false,
      });
    });
    clickPulse(8100);
    schedule(8300, () => {
      setExternalScanSignal((n) => n + 1);
    });

    // Step 6: Navigate to Ask Agent
    schedule(10900, () => {
      setDemoState({
        active: true,
        stepNumber: 6,
        caption: caps.askNav,
        targetSelector: '[data-demo-target="nav-ask"]',
        clicking: false,
      });
    });
    clickPulse(11500);
    schedule(11750, () => {
      setActiveTab('ask');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Step 7: Click suggested question chip & watch typing synthesis
    schedule(12400, () => {
      setDemoState({
        active: true,
        stepNumber: 7,
        caption: caps.askSubmit,
        targetSelector: '[data-demo-target="ask-suggestion-1"]',
        clicking: false,
      });
    });
    clickPulse(13000);
    schedule(13200, () => {
      setExternalAskTrigger((n) => n + 1);
    });

    // Step 8: Finish Auto Demo cleanly
    schedule(15300, () => {
      setDemoState({
        active: true,
        stepNumber: 8,
        caption: caps.done,
        targetSelector: null,
        clicking: false,
      });
    });
    schedule(17700, () => {
      stopAutoDemo();
    });
  }, [clearDemoTimers, lang, showToast, stopAutoDemo]);

  const openModal = (mode: AccessModalMode) => {
    setAccessModalMode(mode);
    setAccessModalOpen(true);
  };

  const handleNavigate = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTeamAuthenticated = useCallback(
    (workspace: TeamWorkspaceData, goToAnalyze: boolean) => {
      setActiveTeam(workspace);
      if (goToAnalyze) {
        setActiveTab('radar');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  const handleLeaveWorkspace = () => {
    leaveTeamWorkspace();
    setActiveTeam(null);
    setHighlightedComplaintId(null);
    setActiveTab('overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddComplaint = (item: ComplaintItem) => {
    if (!activeTeam) return;
    const updated: TeamWorkspaceData = {
      ...activeTeam,
      complaints: [item, ...activeTeam.complaints],
    };
    setActiveTeam(updated);
    saveTeamWorkspace(updated);
    setHighlightedComplaintId(item.id);
  };

  const handleReplaceComplaints = (items: ComplaintItem[]) => {
    if (!activeTeam) return;
    const updated: TeamWorkspaceData = {
      ...activeTeam,
      complaints: items,
    };
    setActiveTeam(updated);
    saveTeamWorkspace(updated);
    setHighlightedComplaintId(null);
  };

  const handleUpdateEvaluationSamples = (nextSamples: EvaluationSample[]) => {
    if (!activeTeam) return;
    const updated: TeamWorkspaceData = {
      ...activeTeam,
      evaluationSamples: nextSamples,
    };
    setActiveTeam(updated);
    saveTeamWorkspace(updated);
  };

  const handleSaveQaTurns = (nextTurns: StoredChatTurn[]) => {
    if (activeTeam) {
      const updated: TeamWorkspaceData = {
        ...activeTeam,
        qaHistory: nextTurns,
      };
      setActiveTeam(updated);
      saveTeamWorkspace(updated);
    } else {
      setGuestQaTurns(nextTurns);
    }
  };

  const handleJumpToComplaint = (complaintId: string) => {
    setHighlightedComplaintId(complaintId);
    setActiveTab('radar');
    window.setTimeout(() => {
      const el = document.getElementById(`complaint-${complaintId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);
  };

  const handleExportReport = () => {
    downloadIntelligenceReport({ lang, complaints, evaluationSamples });
    showToast(t.actions.exportedToast);
  };

  const handleSubmitSurvey = (response: SurveyResponse) => {
    if (activeTeam) {
      const nextResponses = [...(activeTeam.surveyResponses ?? []), response];
      const updated: TeamWorkspaceData = {
        ...activeTeam,
        surveyResponses: nextResponses,
      };
      setActiveTeam(updated);
      saveTeamWorkspace(updated);
      markSurveySubmittedInBrowser(activeTeam.codeHash);
    } else {
      const next = appendGuestSurveyResponse(response);
      setGuestSurveyResponses(next);
      markSurveySubmittedInBrowser(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9FF] text-slate-900">
      {showSplash && (
        <SplashScreen lang={lang} onComplete={() => setShowSplash(false)} />
      )}

      <Navbar
        activeTab={activeTab}
        onTabChange={handleNavigate}
        lang={lang}
        onLangChange={setLang}
        activeTeam={activeTeam}
        onOpenRegister={() => openModal('register')}
        onOpenJoin={() => openModal('join')}
        onLeaveWorkspace={handleLeaveWorkspace}
        onExportReport={handleExportReport}
      />

      <main className="flex-1">
        {activeTab === 'overview' && (
          <div className="animate-tab-in">
            <HeroSection
              lang={lang}
              activeTeam={activeTeam}
              totalComplaints={stats.totalComplaints}
              highSeverityCount={stats.highSeverityCount}
              themeCount={stats.themeCount}
              accuracyPct={stats.accuracyPct}
              onNavigate={handleNavigate}
              onOpenRegister={() => openModal('register')}
              onStartAutoDemo={startAutoDemo}
              onOpenSurvey={() => setSurveyOpen(true)}
            />
            <OverviewSection
              lang={lang}
              complaints={complaints}
              totalComplaints={stats.totalComplaints}
              highSeverityCount={stats.highSeverityCount}
              themeCount={stats.themeCount}
              accuracyPct={stats.accuracyPct}
              onNavigate={handleNavigate}
            />
          </div>
        )}

        {activeTab === 'radar' &&
          (activeTeam ? (
            <ThemesRadarView
              lang={lang}
              complaints={complaints}
              onAddComplaint={handleAddComplaint}
              onReplaceComplaints={handleReplaceComplaints}
              highlightedComplaintId={highlightedComplaintId}
              onExportReport={handleExportReport}
              onShowToast={showToast}
              externalScanSignal={externalScanSignal}
              externalExpandTheme={externalExpandTheme}
            />
          ) : (
            <LockedWorkspaceScreen
              lang={lang}
              onEnterCode={() => openModal('join')}
              onRegisterTeam={() => openModal('register')}
            />
          ))}

        {activeTab === 'ask' && (
          <AskAgentView
            lang={lang}
            complaints={complaints}
            savedTurns={qaTurns}
            onSaveTurns={handleSaveQaTurns}
            onJumpToComplaint={handleJumpToComplaint}
            externalAskTrigger={externalAskTrigger}
          />
        )}

        {activeTab === 'evaluation' &&
          (activeTeam ? (
            <EvaluationView
              lang={lang}
              samples={evaluationSamples}
              onUpdateSamples={handleUpdateEvaluationSamples}
            />
          ) : (
            <LockedWorkspaceScreen
              lang={lang}
              onEnterCode={() => openModal('join')}
              onRegisterTeam={() => openModal('register')}
            />
          ))}

        {activeTab === 'survey' &&
          (activeTeam ? (
            <SurveyResultsView
              lang={lang}
              responses={surveyResponses}
              onTakeSurvey={() => setSurveyOpen(true)}
            />
          ) : (
            <LockedWorkspaceScreen
              lang={lang}
              onEnterCode={() => openModal('join')}
              onRegisterTeam={() => openModal('register')}
            />
          ))}
      </main>

      <footer className="border-t border-violet-100 bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="font-medium text-slate-700">{t.footer.disclaimer}</p>
          <p>{t.footer.privacyNote}</p>
        </div>
      </footer>

      <SurveyOverlay
        isOpen={surveyOpen}
        lang={lang}
        onLangChange={setLang}
        alreadySubmitted={alreadySubmittedSurvey}
        hasTeamWorkspace={Boolean(activeTeam)}
        onClose={() => setSurveyOpen(false)}
        onSubmitResponse={handleSubmitSurvey}
        onOpenResults={() => {
          setSurveyOpen(false);
          handleNavigate('survey');
        }}
      />

      <TeamAccessModal
        isOpen={accessModalOpen}
        initialMode={accessModalMode}
        onClose={() => setAccessModalOpen(false)}
        onTeamAuthenticated={handleTeamAuthenticated}
        lang={lang}
        demoStepCommand={demoModalCmd}
      />

      <AutoDemoOverlay
        active={demoState.active}
        lang={lang}
        stepNumber={demoState.stepNumber}
        totalSteps={8}
        caption={demoState.caption}
        targetSelector={demoState.targetSelector}
        clicking={demoState.clicking}
        onStop={stopAutoDemo}
      />

      <AvantGardeCursor disabled={demoState.active} />

      {toast && (
        <div
          key={toast.id}
          role="status"
          className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-2xl border-2 border-slate-950 bg-[#E8FF00] px-4 py-3 text-sm font-extrabold text-slate-950 sticker-shadow animate-toast-in"
        >
          <CheckCircle2 className="h-4 w-4 text-slate-950 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
