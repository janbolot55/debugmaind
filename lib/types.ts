// ─── Core Domain Types ───────────────────────────────────────────────────────

export type BugCategory =
  | "logic_error"
  | "off_by_one"
  | "state_bug"
  | "flow_bug"
  | "type_bug"
  | "async_bug"
  | "null_bug"
  | "boundary_bug";

export type Difficulty = "beginner" | "intermediate" | "senior";

export type MentalState = "flow" | "fatigue" | "stuck" | "normal";

export type TrainStep = "read" | "locate" | "explain" | "fix";

export type SquadRole = "reader" | "analyst" | "fixer" | "verifier";

// ─── Database Row Types ──────────────────────────────────────────────────────

export interface DbUser {
  id: string;
  username: string;
  avatar_url: string | null;
  xp: number;
  streak: number;
  elo: number;
  level_score: number;
  created_at: string;
}

export interface DbChallenge {
  id: string;
  code: string;
  language: string;
  bug_line: number;
  bug_type: BugCategory;
  difficulty: Difficulty;
  explanation: string;
  test_cases: TestCase[];
}

export interface DbAttempt {
  id: string;
  user_id: string;
  challenge_id: string;
  clicked_line: number;
  user_explanation: string;
  reasoning_score: number;
  fixed: boolean;
  response_time_ms: number;
  created_at: string;
}

export interface DbMentalStateLog {
  id: string;
  user_id: string;
  session_id: string;
  state: MentalState;
  avg_response_time: number;
  error_rate: number;
  rethink_rate: number;
  recorded_at: string;
}

export interface DbFearMap {
  user_id: string;
  bug_type: BugCategory;
  confidence_score: number;
  fear_score: number;
  avoidance_count: number;
  updated_at: string;
}

export interface DbSquadSession {
  id: string;
  challenge_id: string;
  player1_id: string;
  player2_id: string | null;
  player3_id: string | null;
  player4_id: string | null;
  roles_json: Record<string, SquadRole>;
  result: "win" | "loss" | "pending";
  team_elo_change: number;
  created_at: string;
}

// ─── Application Types ────────────────────────────────────────────────────────

export interface TestCase {
  input: string;
  expected_output: string;
  description: string;
}

export interface SessionMetrics {
  response_time_ms: number[];
  error_rate: number;
  rethink_rate: number;
  session_duration_ms: number;
  challenge_count: number;
}

export type FearMapSnapshot = Partial<Record<BugCategory, number>>;

// ─── ЖАНБОЛОТ AI Payload ──────────────────────────────────────────────────────

export interface JanbolotPayload {
  buggy_code: string;
  correct_line: number;
  bug_type: BugCategory;
  user_clicked_line: number;
  user_explanation: string;
  attempt_number: number;
  user_level: Difficulty;
  mental_state: MentalState;
  fear_map_snapshot: FearMapSnapshot;
}

export interface JanbolotResponse {
  message: string;
  score: number;
  hint?: string;
}

// ─── Train Store State ────────────────────────────────────────────────────────

export interface TrainState {
  step: TrainStep;
  challenge: DbChallenge | null;
  clickedLine: number | null;
  userExplanation: string;
  userFix: string;
  attemptNumber: number;
  stepStartTime: number;
  janbolotMessage: string | null;
  reasoningScore: number | null;
  testsPassed: boolean | null;
  sessionMetrics: SessionMetrics;
  mentalState: MentalState;
  showMentalBreak: boolean;
}
