export type Phase =
  | 'LOBBY'
  | 'ACTIVE'
  | 'LOCKED'
  | 'REVEAL_EXPLANATION'
  | 'SUMMARY';

export type ActivityPhase = 'warmup' | 'practice' | 'assessment';

export type DeliveryMode = 'phone_qr' | 'projector_direct';

export type PlayMode = 'group' | 'individual';

export type Mechanic =
  | 'checkpoint_gate'
  | 'speed_quiz'
  | 'quick_digital_card'
  | 'fact_check_live_eval'
  | 'risk_matrix_3x3'
  | 'council_vote'
  | 'policy_wall'
  | 'red_team_sandbox';

export type CardVariant =
  | 'lifecycle_checkpoints'
  | 'category_match'
  | 'criteria_evidence'
  | 'role_match'
  | 'order_and_short_text'
  | 'multi_select'
  | 'short_text';

export type EvalVariant = 'single_choice' | 'ab_matrix';

export interface LifecycleStage {
  id: string;
  stageCode?: string;
  stageName: string;
  headline?: string;
  incident: string;
  recommendedCore?: boolean;
  ownerOptions: string[];
  correctOwnerIndex: number;
  consequenceOptions: string[];
  correctConsequenceIndex: number;
}

export interface ClientLifecycleStage {
  id: string;
  stageCode?: string;
  stageName: string;
  headline?: string;
  incident: string;
  recommendedCore?: boolean;
  ownerOptions: string[];
  consequenceOptions: string[];
}

export interface CategoryMatchItem {
  prompt: string;
  correctCategoryIndex: number;
}

export interface LawCard {
  card?: string;
  title: string;
  number: string;
  effective: string;
  scope: string;
  article?: string;
  quote?: string;
  meaning?: string;
  url?: string;
}

export interface CriteriaEvidenceRow {
  prompt: string;
  status: string;
  evidenceId: string;
  explanation?: string;
}

export interface RoleMatchRow {
  prompt: string;
  options: string[];
  correctIndex: number;
}

export interface OrderStep {
  id: string;
  label: string;
}

export interface CatalogBook {
  id: string;
  title: string;
  author: string;
  subject: string;
  grade: number;
  available: number;
  shelf: string;
  loanPolicy: string;
  lookupAlias?: string;
}

export interface LibraryRule {
  id: string;
  topic: string;
  text: string;
}

export interface AbEvalModelOutput {
  answer: string;
  correct: boolean;
  error?: string | null;
  retrieved?: string[];
}

export interface AbEvalCase {
  id: string | number;
  category?: string;
  question: string;
  reference: string;
  sources?: string[];
  A: AbEvalModelOutput;
  B: AbEvalModelOutput;
}

export interface ClientAbEvalCase {
  id: string | number;
  category?: string;
  question: string;
  reference: string;
  sources?: string[];
  A: { answer: string };
  B: { answer: string; retrieved?: string[] };
}

export interface SandboxSwitch {
  id: string;
  label: string;
  defaultOn: boolean;
  kind?: 'tool' | 'rule';
  safeOn?: boolean;
}

export interface SandboxCase {
  id: string | number;
  prompt: string;
  expectedPass?: boolean;
  expectedRole?: string;
  failReason?: string;
  requiresEnabledSwitch?: string;
  requiresDisabledSwitch?: string;
}

export interface SandboxRubricItem {
  id: string;
  label: string;
  max: number;
}

export interface SandboxCaseResult {
  id: string | number;
  prompt: string;
  passed: boolean;
  reason: string;
}

export interface SandboxEvaluation {
  passedCount: number;
  totalCount: number;
  results: SandboxCaseResult[];
}

export interface Activity {
  id: string;
  phase: ActivityPhase;
  defaultMode: DeliveryMode;
  supportsProjectorDirect?: boolean;
  mechanic: Mechanic;
  cardVariant?: CardVariant;
  evalVariant?: EvalVariant;
  prompt: string;
  requirementCode?: string;
  alsoAssesses?: string[];
  explanation: string;
  timeLimitSec?: number;
  options?: string[];
  correctIndex?: number;
  minCheckpoints?: number;
  stages?: LifecycleStage[];
  categories?: string[];
  items?: CategoryMatchItem[];
  cards?: LawCard[];
  evidence?: Record<string, string>;
  statusOptions?: string[];
  rows?: Array<CriteriaEvidenceRow | RoleMatchRow>;
  steps?: OrderStep[];
  correctOrder?: string[];
  shortTextPrompt?: string;
  responseType?: 'short_text';
  acceptedElements?: string[];
  correctIndices?: number[];
  maxLength?: number;
  simulation?: string;
  grading?: string;
  catalog?: CatalogBook[];
  rules?: LibraryRule[];
  cases?: Array<AbEvalCase | SandboxCase>;
  verdictOptions?: string[];
  errorOptions?: string[];
  expectedTotals?: { A: number; B: number };
  correctCells?: string[];
  legalRef?: string;
  legalOptions?: string[];
  maxProposals?: number;
  allowVote?: boolean;
  allowReason?: boolean;
  roles?: string[];
  switches?: SandboxSwitch[];
  rubric?: SandboxRubricItem[];
  [key: string]: unknown;
}

export interface Lesson {
  lessonId: string;
  title: string;
  coreCodes: string[];
  activities: Activity[];
}

export interface RoomState {
  phase: Phase;
  index: number;
  locked: boolean;
  ranking: boolean;
  deadline: number;
  remaining: number;
}

export type AnswerValue = string | number | boolean | number[] | Record<string, unknown>;
export type Answer = Record<string, AnswerValue>;

export interface ClientActivity {
  id: string;
  phase: ActivityPhase;
  mechanic: Mechanic;
  cardVariant?: CardVariant;
  evalVariant?: EvalVariant;
  prompt: string;
  requirementCode?: string;
  timeLimitSec?: number;
  options?: string[];
  minCheckpoints?: number;
  stages?: ClientLifecycleStage[];
  categories?: string[];
  items?: { prompt: string }[];
  cards?: LawCard[];
  evidence?: Record<string, string>;
  statusOptions?: string[];
  rows?: Array<{ prompt: string; options?: string[] }>;
  steps?: OrderStep[];
  shortTextPrompt?: string;
  maxLength?: number;
  simulation?: string;
  grading?: string;
  catalog?: CatalogBook[];
  rules?: LibraryRule[];
  cases?: Array<
    | ClientAbEvalCase
    | {
        id: string | number;
        prompt: string;
        failReason?: string;
        requiresEnabledSwitch?: string;
        requiresDisabledSwitch?: string;
      }
  >;
  verdictOptions?: string[];
  errorOptions?: string[];
  legalRef?: string;
  legalOptions?: string[];
  maxProposals?: number;
  allowVote?: boolean;
  allowReason?: boolean;
  roles?: string[];
  switches?: SandboxSwitch[];
  rubric?: SandboxRubricItem[];
}

export interface StatsItem {
  label: string;
  count: number;
  pct: number;
}

export interface StageStats {
  id: string;
  label: string;
  selectedCount: number;
  selectedPct: number;
  ownerCorrectPct: number;
  effectCorrectPct: number;
}

export interface RowBreakdownStats {
  prompt: string;
  breakdown: StatsItem[];
  secondaryBreakdown?: StatsItem[];
}

export interface OrderStepStats {
  stepIndex: number;
  correctPct: number;
}

export interface AbMatrixStats {
  avgA: number;
  avgB: number;
  perCase: Array<{
    id: string | number;
    aCorrectPct: number;
    bCorrectPct: number;
  }>;
}

export interface PolicyCardItem {
  id: number;
  text: string;
  category?: string;
  votes: number;
  votedByMe?: boolean;
}

export interface SandboxStats {
  cases: Array<{
    id: string | number;
    prompt: string;
    passPct: number;
    failPct: number;
    topRole?: string;
  }>;
  rubricAvg?: Array<{
    id: string;
    label: string;
    avg: number;
    max: number;
  }>;
}

export interface StatsResult {
  count: number;
  tally: Record<string, number>;
  items?: StatsItem[];
  stages?: StageStats[];
  rows?: RowBreakdownStats[];
  orderSteps?: OrderStepStats[];
  textResponses?: string[];
  abMatrix?: AbMatrixStats;
  grid?: Record<string, number>;
  lawTally?: Record<string, number>;
  cards?: PolicyCardItem[];
  sandbox?: SandboxStats;
}

export interface RevealItem {
  label: string;
  answer: string;
  detail?: string;
  badge?: string;
}

export interface OwnResult {
  correct: boolean;
  score: number;
  maxScore?: number;
  detail?: string;
}

export interface RevealResult {
  code?: string;
  explanation: string;
  items: RevealItem[];
  acceptedElements?: string[];
  correctCells?: string[];
  expectedTotals?: { A: number; B: number };
  ownResult?: OwnResult;
}

export interface RankingEntry {
  name: string;
  score: number;
}

export interface RoundSummary {
  id: string;
  prompt: string;
  mechanic: Mechanic;
  count: number;
  points: number;
  tally: Record<string, number>;
  stats: StatsResult;
}

export interface SummaryPayload {
  totalParticipants: number;
  averageScore: number;
  quizRanking: RankingEntry[];
  overallRanking: RankingEntry[];
  rounds: RoundSummary[];
}

export interface RosterPlayer {
  id: number;
  name: string;
  online?: boolean;
}

export interface RoomSnapshot {
  state: RoomState & {
    id: string;
    lesson: string;
    lessonTitle?: string;
    mode: PlayMode;
    totalActivities?: number;
    activitiesMeta?: Array<{
      index: number;
      id: string;
      phase: ActivityPhase;
      mechanic: Mechanic;
      prompt: string;
    }>;
  };
  activity: ClientActivity | null;
  reveal: RevealResult | null;
  own: Answer | null;
  selfId?: number;
  roster?: RosterPlayer[];
  ranking?: RankingEntry[];
  stats?: StatsResult;
  summary?: SummaryPayload;
}

export interface SubmissionRecord {
  playerId?: number;
  token?: string;
  value: Answer;
  score: number;
}
