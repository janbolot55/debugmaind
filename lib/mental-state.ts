import type { SessionMetrics, MentalState } from "./types";

export interface MentalStateResult {
  state: MentalState;
  message: string | null;
}

const FLOW_THRESHOLD_MS = 15_000;   // быстрее 15 сек — хорошо
const FATIGUE_THRESHOLD_MS = 45_000; // медленнее 45 сек — усталость
const HIGH_ERROR_RATE = 0.5;         // 50%+ ошибок → усталость
const HIGH_RETHINK_RATE = 0.4;       // 40%+ переосмыслений → застрял

export function computeMentalState(metrics: SessionMetrics): MentalStateResult {
  const { response_time_ms, error_rate, rethink_rate, challenge_count } = metrics;

  // Вычисляем только после 5+ вызовов
  if (challenge_count < 5 || response_time_ms.length === 0) {
    return { state: "normal", message: null };
  }

  const recent = response_time_ms.slice(-10);
  const avgTime = recent.reduce((a, b) => a + b, 0) / recent.length;

  // FLOW: быстро + мало ошибок
  if (avgTime < FLOW_THRESHOLD_MS && error_rate < 0.2 && rethink_rate < 0.2) {
    return { state: "flow", message: null };
  }

  // STUCK: много переосмыслений + долго думает
  if (rethink_rate > HIGH_RETHINK_RATE && avgTime > FATIGUE_THRESHOLD_MS) {
    return {
      state: "stuck",
      message: "The pattern hides itself from a tired eye. What if you approach it from the other side?",
    };
  }

  // FATIGUE: медленно + много ошибок
  if (avgTime > FATIGUE_THRESHOLD_MS || error_rate > HIGH_ERROR_RATE) {
    return {
      state: "fatigue",
      message: "The mountain does not rush. Rest, then return.",
    };
  }

  return { state: "normal", message: null };
}

export function shouldShowBreak(state: MentalState): boolean {
  return state === "fatigue" || state === "stuck";
}
