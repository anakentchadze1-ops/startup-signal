import {
  ComplaintItem,
  EvaluationSample,
  INITIAL_COMPLAINTS,
  INITIAL_EVALUATION_SAMPLES,
} from '../data/complaints.ts';

export type Q1OptionId = 'many' | 'once_twice' | 'wanted' | 'never';
export type Q2OptionId =
  | 'slow_response'
  | 'hidden_fees'
  | 'no_human'
  | 'unclear_info'
  | 'passed_around'
  | 'other';
export type Q4OptionId =
  | 'ai_themes'
  | 'real_quotes'
  | 'signal_map'
  | 'startup_ideas'
  | 'ask_questions';
export type Q6OptionId = 'definitely' | 'maybe' | 'probably_not';

export interface SurveyResponse {
  id: string;
  submittedAt: string;
  q1: Q1OptionId;
  q2: Q2OptionId[];
  q3: 1 | 2 | 3 | 4 | 5;
  q4: Q4OptionId;
  q5: 1 | 2 | 3 | 4 | 5;
  q6: Q6OptionId;
  q7: string;
}

export interface StoredChatTurn {
  id: string;
  question: string;
  answer: string;
  citedComplaintIds: string[];
  mode: 'gemini' | 'heuristic';
}

export interface TeamWorkspaceData {
  codeHash: string;
  companyName: string;
  industry: string;
  createdAt: string;
  complaints: ComplaintItem[];
  qaHistory: StoredChatTurn[];
  evaluationSamples: EvaluationSample[];
  surveyResponses?: SurveyResponse[];
}

const TEAMS_STORAGE_KEY = 'civicradar_teams_by_hash_v1';
const ACTIVE_HASH_KEY = 'civicradar_active_team_hash_v1';
const JOIN_GUARD_KEY = 'civicradar_join_guard_v1';
const GUEST_SURVEY_KEY = 'civicradar_guest_survey_responses_v1';
const SURVEY_SUBMITTED_KEY = 'civicradar_survey_submitted_v1';

// Unambiguous alphabet: excludes 0, O, 1, I
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomGroup(length: number): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  }
  return out;
}

export function normalizeTeamCode(raw: string): string {
  return raw.trim().toUpperCase();
}

/**
 * Computes SHA-256 hex digest of the normalized Team Code using crypto.subtle.
 * Plain-text team codes are never persisted to storage.
 */
export async function hashTeamCode(rawCode: string): Promise<string> {
  const normalized = normalizeTeamCode(rawCode);
  const data = new TextEncoder().encode(normalized);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function readAllTeams(): Record<string, TeamWorkspaceData> {
  try {
    const raw = localStorage.getItem(TEAMS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function writeAllTeams(teams: Record<string, TeamWorkspaceData>): void {
  localStorage.setItem(TEAMS_STORAGE_KEY, JSON.stringify(teams));
}

export async function generateUniqueTeamCode(): Promise<{ code: string; codeHash: string }> {
  const existing = readAllTeams();
  for (let attempt = 0; attempt < 15; attempt++) {
    const code = `SIG-${randomGroup(4)}-${randomGroup(4)}`;
    const codeHash = await hashTeamCode(code);
    if (!existing[codeHash]) {
      return { code, codeHash };
    }
  }
  const fallbackCode = `SIG-${randomGroup(4)}-${randomGroup(4)}`;
  return { code: fallbackCode, codeHash: await hashTeamCode(fallbackCode) };
}

export async function registerTeamWorkspace(params: {
  companyName: string;
  industry: string;
}): Promise<{ plainCode: string; workspace: TeamWorkspaceData }> {
  const { code, codeHash } = await generateUniqueTeamCode();
  const teams = readAllTeams();

  const workspace: TeamWorkspaceData = {
    codeHash,
    companyName: params.companyName.trim(),
    industry: params.industry.trim(),
    createdAt: new Date().toISOString(),
    complaints: INITIAL_COMPLAINTS.map((c) => ({ ...c })),
    qaHistory: [],
    evaluationSamples: INITIAL_EVALUATION_SAMPLES.map((s) => ({ ...s })),
    surveyResponses: [],
  };

  teams[codeHash] = workspace;
  writeAllTeams(teams);
  localStorage.setItem(ACTIVE_HASH_KEY, codeHash);

  return { plainCode: code, workspace };
}

export async function joinTeamByCode(rawCode: string): Promise<TeamWorkspaceData | null> {
  const codeHash = await hashTeamCode(rawCode);
  const teams = readAllTeams();
  const match = teams[codeHash];
  if (!match) return null;
  localStorage.setItem(ACTIVE_HASH_KEY, codeHash);
  return match;
}

export function loadActiveTeamWorkspace(): TeamWorkspaceData | null {
  try {
    const activeHash = localStorage.getItem(ACTIVE_HASH_KEY);
    if (!activeHash) return null;
    const teams = readAllTeams();
    const team = teams[activeHash];
    if (!team) return null;

    // Backfill state on cached CFPB sample complaints if saved before state support
    const defaultStateById = new Map(
      INITIAL_COMPLAINTS.map((item) => [item.id, item.state])
    );
    const hydratedComplaints = team.complaints.map((c) =>
      !c.state && defaultStateById.has(c.id)
        ? { ...c, state: defaultStateById.get(c.id) }
        : c
    );

    return {
      ...team,
      complaints: hydratedComplaints,
    };
  } catch {
    return null;
  }
}

export function saveTeamWorkspace(workspace: TeamWorkspaceData): void {
  const teams = readAllTeams();
  teams[workspace.codeHash] = workspace;
  writeAllTeams(teams);
}

export function leaveTeamWorkspace(): void {
  localStorage.removeItem(ACTIVE_HASH_KEY);
}

export interface JoinGuardState {
  failedAttempts: number;
  lockedUntil: number; // epoch ms, 0 if unlocked
}

export function readJoinGuard(): JoinGuardState {
  try {
    const raw = localStorage.getItem(JOIN_GUARD_KEY);
    if (!raw) return { failedAttempts: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw) as JoinGuardState;
    if (parsed.lockedUntil && Date.now() >= parsed.lockedUntil) {
      const reset = { failedAttempts: 0, lockedUntil: 0 };
      localStorage.setItem(JOIN_GUARD_KEY, JSON.stringify(reset));
      return reset;
    }
    return {
      failedAttempts: Number(parsed.failedAttempts) || 0,
      lockedUntil: Number(parsed.lockedUntil) || 0,
    };
  } catch {
    return { failedAttempts: 0, lockedUntil: 0 };
  }
}

export function recordFailedJoinAttempt(): JoinGuardState {
  const current = readJoinGuard();
  const nextAttempts = current.failedAttempts + 1;
  const lockedUntil = nextAttempts >= 5 ? Date.now() + 30_000 : 0;
  const next: JoinGuardState = {
    failedAttempts: nextAttempts,
    lockedUntil,
  };
  localStorage.setItem(JOIN_GUARD_KEY, JSON.stringify(next));
  return next;
}

export function resetJoinGuard(): JoinGuardState {
  const reset = { failedAttempts: 0, lockedUntil: 0 };
  localStorage.setItem(JOIN_GUARD_KEY, JSON.stringify(reset));
  return reset;
}

export function loadGuestSurveyResponses(): SurveyResponse[] {
  try {
    const raw = localStorage.getItem(GUEST_SURVEY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendGuestSurveyResponse(response: SurveyResponse): SurveyResponse[] {
  const next = [...loadGuestSurveyResponses(), response];
  localStorage.setItem(GUEST_SURVEY_KEY, JSON.stringify(next));
  return next;
}

export function hasSubmittedSurveyInBrowser(teamHash?: string | null): boolean {
  try {
    const raw = localStorage.getItem(SURVEY_SUBMITTED_KEY);
    if (!raw) return false;
    const map = JSON.parse(raw) as Record<string, boolean>;
    const key = teamHash || 'guest';
    return Boolean(map[key]);
  } catch {
    return false;
  }
}

export function markSurveySubmittedInBrowser(teamHash?: string | null): void {
  try {
    const raw = localStorage.getItem(SURVEY_SUBMITTED_KEY);
    const map: Record<string, boolean> = raw ? JSON.parse(raw) : {};
    const key = teamHash || 'guest';
    map[key] = true;
    localStorage.setItem(SURVEY_SUBMITTED_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}
