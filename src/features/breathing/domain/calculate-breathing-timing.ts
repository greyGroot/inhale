export type BreathingPhaseSeconds = [number, number, number, number];

export interface BreathingTiming {
  /** Inhale, hold after inhale, exhale, hold after exhale (1:2:1:2 ratio). */
  phaseSeconds: BreathingPhaseSeconds;
  cycleSeconds: number;
  cycleCount: number;
  practiceSeconds: number;
}

const MIN_REQUESTED_MINUTES = 1;
const MAX_REQUESTED_MINUTES = 30;
const MIN_SECONDS_PER_UNIT = 1;
const MAX_SECONDS_PER_UNIT = 10;
const SECONDS_PER_MINUTE = 60;
const HALF_SECOND_STEPS_PER_SECOND = 2;

/**
 * Calculates the timing of a guided breathing practice.
 *
 * Each phase lasts `secondsPerUnit` (inhale, exhale) or twice that (holds), so a
 * cycle is six units long. The practice runs the smallest whole number of cycles
 * that reaches the requested minutes; durations that already fit whole cycles stay exact.
 *
 * Inputs are validated at runtime because callers may be untyped (e.g. form input).
 *
 * @throws {RangeError} when `requestedMinutes` is not a whole number in 1–30, or
 *   `secondsPerUnit` is not a finite number in 1–10 using half-second steps.
 */
export function calculateBreathingTiming(requestedMinutes: number, secondsPerUnit: number): BreathingTiming {
  if (
    !Number.isInteger(requestedMinutes) ||
    requestedMinutes < MIN_REQUESTED_MINUTES ||
    requestedMinutes > MAX_REQUESTED_MINUTES
  ) {
    throw new RangeError(
      `requestedMinutes must be a whole number from ${MIN_REQUESTED_MINUTES} to ${MAX_REQUESTED_MINUTES}`,
    );
  }

  if (
    !Number.isFinite(secondsPerUnit) ||
    secondsPerUnit < MIN_SECONDS_PER_UNIT ||
    secondsPerUnit > MAX_SECONDS_PER_UNIT ||
    !Number.isInteger(secondsPerUnit * HALF_SECOND_STEPS_PER_SECOND)
  ) {
    throw new RangeError(
      `secondsPerUnit must be a finite number from ${MIN_SECONDS_PER_UNIT} to ${MAX_SECONDS_PER_UNIT} in half-second steps`,
    );
  }

  const inhale = secondsPerUnit;
  const holdAfterInhale = 2 * secondsPerUnit;
  const exhale = secondsPerUnit;
  const holdAfterExhale = 2 * secondsPerUnit;
  // Every value here is a multiple of 0.5, so these sums and products are exact.
  const cycleSeconds = inhale + holdAfterInhale + exhale + holdAfterExhale;

  // Integer / half-step quotient: the exact result is either an integer or at least 1/60
  // away from one, so Math.ceil is not affected by floating-point error.
  const targetSeconds = requestedMinutes * SECONDS_PER_MINUTE;
  const cycleCount = Math.ceil(targetSeconds / cycleSeconds);
  const practiceSeconds = cycleCount * cycleSeconds;

  return {
    phaseSeconds: [inhale, holdAfterInhale, exhale, holdAfterExhale],
    cycleSeconds,
    cycleCount,
    practiceSeconds,
  };
}
