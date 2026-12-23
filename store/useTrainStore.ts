import { create } from "zustand";
import type { DbChallenge, MentalState, SessionMetrics, Difficulty } from "@/lib/types";

export interface ResultData {
  ilbirsMessage: string;
  reasoningScore: number;   // 0-100
  lineCorrect: boolean;
  fixPassed: boolean;
  xpGained: number;
  speedBonus: number;
  timeTakenMs: number;
  streakMultiplier: number;
}

const defaultMetrics: SessionMetrics = {
  response_time_ms: [],
  error_rate: 0,
  rethink_rate: 0,
  session_duration_ms: 0,
  challenge_count: 0,
};

const makeSessionId = () =>
  `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

interface TrainStore {
  // Current challenge
  challenge: DbChallenge | null;
  setChallenge: (c: DbChallenge) => void;

  // User inputs
  clickedLine: number | null;
  userExplanation: string;
  userFix: string;
  setClickedLine: (line: number) => void;
  setUserExplanation: (text: string) => void;
  setUserFix: (code: string) => void;

  // Submission state
  submitting: boolean;
  submitted: boolean;
  result: ResultData | null;
  setSubmitting: (v: boolean) => void;
  setResult: (r: ResultData) => void;

  // Timing (reset on each new challenge)
  challengeStartTime: number;

  // Session stats
  sessionXP: number;
  sessionStreak: number;
  sessionCorrect: number;
  sessionTotal: number;
  sessionTimes: number[];

  // Mental state
  mentalState: MentalState;
  showMentalBreak: boolean;
  setMentalState: (s: MentalState) => void;
  setShowMentalBreak: (v: boolean) => void;

  // Session metrics (for adaptive difficulty)
  sessionMetrics: SessionMetrics;
  sessionId: string;

  // Called when user clicks "Next challenge" — updates session stats, clears round state
  advanceSession: (xpGained: number, correct: boolean, timeTakenMs: number) => void;
  reset: () => void;
}

export const useTrainStore = create<TrainStore>((set, get) => ({
  challenge: null,
  setChallenge: (c) => set({ challenge: c, challengeStartTime: Date.now() }),

  clickedLine: null,
  userExplanation: "",
  userFix: "",
  setClickedLine: (line) => set({ clickedLine: line }),
  setUserExplanation: (text) => set({ userExplanation: text }),
  setUserFix: (code) => set({ userFix: code }),

  submitting: false,
  submitted: false,
  result: null,
  setSubmitting: (v) => set({ submitting: v }),
  setResult: (r) => set({ result: r, submitted: true, submitting: false }),

  challengeStartTime: Date.now(),

  sessionXP: 0,
  sessionStreak: 0,
  sessionCorrect: 0,
  sessionTotal: 0,
  sessionTimes: [],

  mentalState: "normal",
  showMentalBreak: false,
  setMentalState: (state) => set({ mentalState: state }),
  setShowMentalBreak: (show) => set({ showMentalBreak: show }),

  sessionMetrics: { ...defaultMetrics },
  sessionId: makeSessionId(),

  advanceSession: (xpGained, correct, timeTakenMs) => {
    const s = get();
    const newStreak = correct ? s.sessionStreak + 1 : 0;
    const m = s.sessionMetrics;
    const newCount = m.challenge_count + 1;
    const errorCount = correct
      ? Math.round(m.error_rate * (newCount - 1))
      : Math.round(m.error_rate * (newCount - 1)) + 1;

    set({
      // Clear round state
      clickedLine: null,
      userExplanation: "",
      userFix: "",
      submitting: false,
      submitted: false,
      result: null,
      challengeStartTime: Date.now(),
      // Update session
      sessionXP: s.sessionXP + xpGained,
      sessionStreak: newStreak,
      sessionCorrect: s.sessionCorrect + (correct ? 1 : 0),
      sessionTotal: s.sessionTotal + 1,
      sessionTimes: [...s.sessionTimes, timeTakenMs],
      sessionMetrics: {
        response_time_ms: [...m.response_time_ms, timeTakenMs],
        error_rate: errorCount / newCount,
        rethink_rate: m.rethink_rate,
        session_duration_ms: m.session_duration_ms + timeTakenMs,
        challenge_count: newCount,
      },
    });
  },

  reset: () =>
    set({
      challenge: null,
      clickedLine: null,
      userExplanation: "",
      userFix: "",
      submitting: false,
      submitted: false,
      result: null,
      challengeStartTime: Date.now(),
      sessionXP: 0,
      sessionStreak: 0,
      sessionCorrect: 0,
      sessionTotal: 0,
      sessionTimes: [],
      mentalState: "normal",
      showMentalBreak: false,
      sessionMetrics: { ...defaultMetrics },
      sessionId: makeSessionId(),
    }),
}));
