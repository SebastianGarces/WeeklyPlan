export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface WeeklyPlan {
  id: string;
  userId: string;
  weekStartDate: string;
  status: string;
  lockedAt: string | null;
  reconciledAt: string | null;
  reflectionNotes: string | null;
  createdAt: string;
  updatedAt: string;
  commits: WeeklyCommit[];
  comments?: PlanComment[];
}

export interface WeeklyCommit {
  id: string;
  weeklyPlanId: string;
  outcomeId: string | null;
  title: string;
  description: string | null;
  chessCategory: string;
  priority: number;
  effortSize: string;
  reconciliationStatus: string | null;
  reconciliationNotes: string | null;
  carryForward: boolean;
  carryForwardCount: number;
  carriedForwardFromId: string | null;
  createdAt: string;
  updatedAt: string;
  outcome?: Outcome | null;
  carriedForwardFrom?: { id: string; reconciliationNotes?: string | null; weeklyPlanSummary?: { weekStartDate: string } | null } | null;
}

export interface Outcome {
  id: string;
  definingObjectiveId: string;
  name: string;
  description: string | null;
  sortOrder: number;
  definingObjective?: DefiningObjective | null;
}

export interface DefiningObjective {
  id: string;
  rallyCryId: string;
  name: string;
  description: string | null;
  sortOrder: number;
  outcomes?: Outcome[];
  rallyCry?: RallyCry | null;
}

export interface RallyCry {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  definingObjectives?: DefiningObjective[];
}

export interface RcdoHierarchy {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  definingObjectives: {
    id: string;
    rallyCryId: string;
    name: string;
    description: string | null;
    sortOrder: number;
    outcomes: {
      id: string;
      definingObjectiveId: string;
      name: string;
      description: string | null;
      sortOrder: number;
    }[];
  }[];
}

export interface RcdoSearchResult {
  id: string;
  name: string;
  type: string;
  path: string;
}

export interface PlanComment {
  id: string;
  weeklyPlanId: string;
  authorId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author?: { id: string; name: string; email: string };
}

export interface PlanSummary {
  id: string;
  weekStartDate: string;
  status: string;
  commitCount: number;
  completionPercentage: number;
  alignmentPercentage: number;
  summary: string;
}

export interface CommitSuggestion {
  title: string;
  description: string;
  outcomeId: string;
  outcomeName: string;
  chessCategory: string;
  effortSize: string;
  rationale: string;
}

export interface SuggestCommitsResponse {
  suggestions: CommitSuggestion[];
  summary: string;
}

export interface AiInsight {
  category: "team_trend" | "member_alert" | "recommendation" | "positive";
  severity: "info" | "warning" | "critical";
  message: string;
  detail: string;
}

export interface ManagerInsightsResponse {
  insights: AiInsight[];
  generatedAt: string;
}

// ─── Plan Health Score (WI-6) ───

export interface PlanHealthInsight {
  category: string;
  message: string;
  impact: "positive" | "neutral" | "negative";
}

export interface PlanHealthScore {
  score: number;
  grade: string;
  insights: PlanHealthInsight[];
  summary: string;
}

// ─── Personal Analytics (WI-8) ───

export interface WeeklyHistoryEntry {
  weekStartDate: string;
  commitCount: number;
  completionPercentage: number;
  alignmentPercentage: number;
  status: string;
}

export interface TopOutcome {
  outcomeId: string;
  outcomeName: string;
  definingObjectiveName: string;
  rallyCryName: string;
  count: number;
}

export interface FocusTrendEntry {
  weekStartDate: string;
  strategic: number;
  operational: number;
  development: number;
}

export interface PersonalAnalytics {
  weeklyHistory: WeeklyHistoryEntry[];
  streakCount: number;
  averageCompletion: number;
  averageAlignment: number;
  totalCommitsAllTime: number;
  topOutcomes: TopOutcome[];
  focusTrend: FocusTrendEntry[];
}

// ─── Week-over-Week Diff (WI-10) ───

export interface DiffCommit {
  id: string;
  title: string;
  chessCategory: string;
  effortSize: string;
  outcomeId: string | null;
  outcomeName: string | null;
}

export interface WeekSummary {
  weekStartDate: string;
  status: string;
  commitCount: number;
  completionPercentage: number;
  alignmentPercentage: number;
}

export interface MetricsComparison {
  commitCount: { weekA: number; weekB: number; delta: number };
  completionPercentage: { weekA: number; weekB: number; delta: number };
  alignmentPercentage: { weekA: number; weekB: number; delta: number };
}

export interface WeekDiff {
  weekA: WeekSummary;
  weekB: WeekSummary;
  added: DiffCommit[];
  removed: DiffCommit[];
  carriedForward: DiffCommit[];
  unchanged: DiffCommit[];
  metrics: MetricsComparison;
}
