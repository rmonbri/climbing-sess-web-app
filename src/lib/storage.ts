import type { Climb, Grade, Session } from './types'
import { MAX_GRADE, MIN_GRADE } from './types'

const ACTIVE_KEY = 'climbing-sess:v1:active'
const HISTORY_KEY = 'climbing-sess:v1:history'

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isValidGrade(value: unknown): value is Grade {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= MIN_GRADE &&
    value <= MAX_GRADE
  )
}

function isValidClimb(value: unknown): value is Climb {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    isValidGrade(value.grade) &&
    typeof value.loggedAt === 'number' &&
    Number.isFinite(value.loggedAt)
  )
}

function isValidSession(value: unknown): value is Session {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    typeof value.presetId === 'string' &&
    typeof value.startedAt === 'number' &&
    Number.isFinite(value.startedAt) &&
    (value.endedAt === null ||
      (typeof value.endedAt === 'number' && Number.isFinite(value.endedAt))) &&
    Array.isArray(value.climbs) &&
    value.climbs.every(isValidClimb)
  )
}

/** Reads and parses a key. Missing, unreadable or corrupt data yields null. */
function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return null
    return JSON.parse(raw) as unknown
  } catch {
    return null
  }
}

/** Writes are not caught: a failed write must surface to the caller. */
function writeJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value))
}

function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function readActive(): Session | null {
  const value = readJson(ACTIVE_KEY)
  if (!isValidSession(value) || value.endedAt !== null) return null
  return value
}

function readHistory(): Session[] {
  const value = readJson(HISTORY_KEY)
  if (!Array.isArray(value)) return []
  return value.filter(
    (item): item is Session => isValidSession(item) && item.endedAt !== null,
  )
}

export function getActiveSession(): Session | null {
  return readActive()
}

export function startSession(presetId: string): Session {
  const existing = readActive()
  if (existing && existing.presetId === presetId && existing.climbs.length > 0) {
    return existing
  }
  const session: Session = {
    id: createId(),
    presetId,
    startedAt: Date.now(),
    endedAt: null,
    climbs: [],
  }
  writeJson(ACTIVE_KEY, session)
  return session
}

export function logClimb(grade: Grade): Session | null {
  const active = readActive()
  if (!active) return null
  if (!isValidGrade(grade)) return active
  const updated: Session = {
    ...active,
    climbs: [...active.climbs, { id: createId(), grade, loggedAt: Date.now() }],
  }
  writeJson(ACTIVE_KEY, updated)
  return updated
}

export function undoLastClimb(): Session | null {
  const active = readActive()
  if (!active) return null
  if (active.climbs.length === 0) return active
  const updated: Session = {
    ...active,
    climbs: active.climbs.slice(0, -1),
  }
  writeJson(ACTIVE_KEY, updated)
  return updated
}

export function finishSession(): Session | null {
  const active = readActive()
  if (!active) return null
  if (active.climbs.length === 0) {
    localStorage.removeItem(ACTIVE_KEY)
    return null
  }
  const finished: Session = { ...active, endedAt: Date.now() }
  // History is written first so a failed write never loses the session.
  writeJson(HISTORY_KEY, [finished, ...readHistory()])
  localStorage.removeItem(ACTIVE_KEY)
  return finished
}

export function getHistory(): Session[] {
  return readHistory()
    .map((session) => ({ ...session, climbs: [...session.climbs] }))
    .sort((a, b) => (b.endedAt ?? 0) - (a.endedAt ?? 0))
}
