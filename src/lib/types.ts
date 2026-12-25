/** V-scale grade stored as an integer, 0 (V0) to 17 (V17). */
export type Grade = number

export const MIN_GRADE = 0
export const MAX_GRADE = 17
/** Highest grade offered for logging. MAX_GRADE stays 17 so already stored sessions remain valid. */
export const MAX_KEYPAD_GRADE = 12

export interface Climb {
  id: string
  grade: Grade
  /** Epoch ms */
  loggedAt: number
}

export interface Session {
  id: string
  presetId: string
  /** Epoch ms */
  startedAt: number
  /** Epoch ms; null while the session is active */
  endedAt: number | null
  /** Oldest first */
  climbs: Climb[]
}

export interface Preset {
  id: string
  name: string
  description: string
}

export interface Category {
  id: string
  name: string
  description: string
  presets: Preset[]
}
