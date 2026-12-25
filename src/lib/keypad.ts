import type { Session } from './types'
import { MAX_KEYPAD_GRADE } from './types'

/** Number of grade buttons visible at once. */
export const KEYPAD_SIZE = 3
/** How far the window moves per arrow press (one grade). */
export const KEYPAD_STEP = 1
/** Largest valid window start so the window ends at MAX_KEYPAD_GRADE. */
export const MAX_START = MAX_KEYPAD_GRADE - KEYPAD_SIZE + 1

/** Window start one step easier, minimum 0. */
export function easierStart(start: number): number {
  return clampStart(start - KEYPAD_STEP)
}

/** Window start one step harder, capped at MAX_START. */
export function harderStart(start: number): number {
  return clampStart(start + KEYPAD_STEP)
}

function clampStart(start: number): number {
  return Math.min(Math.max(start, 0), MAX_START)
}

/**
 * Initial window start. The reference grade (the last climb of an active session
 * with climbs, otherwise the first climb of the most recent past session, i.e.
 * where the user last began warming up) sits in the middle of the window;
 * without one the window starts at 0.
 */
export function initialStart(session: Session | null, history: Session[]): number {
  const reference = session?.climbs.at(-1) ?? history[0]?.climbs[0]
  return reference ? clampStart(reference.grade - 1) : 0
}
