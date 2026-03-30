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
  completionPct: number;
  alignmentPct: number;
  carryForwardCount: number;
  focusDistribution: {
    strategic: number;
    operational: number;
    development: number;
  };
}

export interface TopOutcome {
  outcomeId: string;
  outcomeName: string;
  count: number;
}

export interface FocusTrendEntry {
  weekStartDate: string;
  strategicPct: number;
  operationalPct: number;
  developmentPct: number;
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
  reconciliationStatus: string | null;
}

export interface WeekSummary {
  weekStartDate: string;
  status: string;
  commitCount: number;
}

export interface DiffWeekMetrics {
  completionPct: number;
  alignmentPct: number;
  effortBreakdown: { small: number; medium: number; large: number };
}

export interface DiffMetrics {
  weekA: DiffWeekMetrics;
  weekB: DiffWeekMetrics;
}

export interface WeekDiff {
  weekA: WeekSummary;
  weekB: WeekSummary;
  added: DiffCommit[];
  removed: DiffCommit[];
  carriedForward: DiffCommit[];
  unchanged: DiffCommit[];
  metrics: DiffMetrics;
}

// ─── Weekly Team Report ───

export interface ReportMemberCommit {
  id: string;
  title: string;
  description: string | null;
  chessCategory: string;
  effortSize: string;
  priority: number;
  reconciliationStatus: string | null;
  reconciliationNotes: string | null;
  carryForward: boolean;
  carryForwardCount: number;
  outcome: {
    id: string;
    name: string;
    definingObjective?: {
      id: string;
      name: string;
      rallyCry?: { id: string; name: string };
    };
  } | null;
}

export interface ReportMember {
  userId: string;
  name: string;
  role: string;
  status: string;
  commitCount: number;
  alignmentPercentage: number;
  completionPercentage: number;
  commits: ReportMemberCommit[];
}

export interface ReportFocusDistribution {
  strategic: { count: number; percentage: number };
  operational: { count: number; percentage: number };
  development: { count: number; percentage: number };
}

export interface WeeklyTeamReport {
  weekStartDate: string;
  totalCommits: number;
  rcdoAlignedPercentage: number;
  completedPercentage: number;
  carryForwardCount: number;
  capacityPoints: number;
  pendingReviewCount: number;
  trends: {
    totalCommits: number;
    rcdoAligned: number;
    completed: number;
    carryForward: number;
  };
  members: ReportMember[];
  rcdoDistribution: {
    rallyCries: {
      id: string;
      name: string;
      commitCount: number;
      percentage: number;
      members: { userId: string; name: string; count: number }[];
    }[];
    unalignedCount: number;
  };
  chronicCarryForwards: {
    commitTitle: string;
    memberName: string;
    carryCount: number;
    outcomeId?: string;
    outcomeName?: string;
  }[];
  focusDistribution: ReportFocusDistribution;
}

export interface ReportSubscription {
  subscribed: boolean;
}
