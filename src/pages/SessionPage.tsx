import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { formatGrade, formatTime } from '../lib/format'
import { findPreset } from '../lib/presets'
import { KEYPAD_SIZE, MAX_START, easierStart, harderStart, initialStart } from '../lib/keypad'
import { finishSession, getHistory, logClimb, startSession, undoLastClimb } from '../lib/storage'
import type { Grade, Preset, Session } from '../lib/types'
import styles from './SessionPage.module.css'

const SAVE_ERROR = "Couldn't save. Your browser storage may be full or blocked."

export default function SessionPage() {
  const { presetId } = useParams()
  const preset = findPreset(presetId)
  if (!preset) return <Navigate to="/" replace />
  return <ActiveSession key={preset.id} preset={preset} />
}

function ActiveSession({ preset }: { preset: Preset }) {
  const navigate = useNavigate()
  const [initial] = useState(() => {
    try {
      return { session: startSession(preset.id), failed: false }
    } catch {
      return { session: null, failed: true }
    }
  })
  const [session, setSession] = useState<Session | null>(initial.session)
  const [error, setError] = useState(initial.failed)
  // Keypad window start. Changes only via the arrow buttons: buttons moving under the thumb cause wrong entries.
  const [start, setStart] = useState(() => initialStart(initial.session, getHistory()))
  const [confirming, setConfirming] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  // Only climbs logged on this screen animate, not restored or uncovered ones.
  const [freshId, setFreshId] = useState<string | null>(null)
  const listRef = useRef<HTMLOListElement>(null)

  const climbs = session?.climbs ?? []
  const newestFirst = [...climbs].reverse()
  const [latest, ...earlier] = newestFirst

  function log(grade: Grade) {
    try {
      // No active session if the initial start failed: start one, then retry.
      const next = logClimb(grade) ?? (startSession(preset.id), logClimb(grade))
      if (!next) throw new Error('No active session')
      setSession(next)
      setFreshId(next.climbs[next.climbs.length - 1].id)
      setAnnouncement(`Logged ${formatGrade(grade)}`)
      setError(false)
      // The list is column-reverse, so scrollTop 0 is the bottom (newest entries).
      if (listRef.current) listRef.current.scrollTop = 0
    } catch {
      setAnnouncement('')
      setError(true)
    }
  }

  function removeLast() {
    if (!latest) return
    try {
      const next = undoLastClimb()
      if (!next) throw new Error('No active session')
      setSession(next)
      setFreshId(null)
      setAnnouncement(`Removed ${formatGrade(latest.grade)}`)
      setError(false)
    } catch {
      setAnnouncement('')
      setError(true)
    }
  }

  function finish() {
    try {
      finishSession()
      navigate(climbs.length ? '/history' : '/', { replace: true })
    } catch {
      setConfirming(false)
      setError(true)
    }
  }

  return (
    <main className={styles.screen}>
      <header className={styles.topBar}>
        {confirming && climbs.length > 0 ? (
          <div className={styles.confirm} role="group" aria-label="Finish session?">
            <p className={styles.question}>Finish session?</p>
            {/* "Keep going" sits where the original Finish button was, so a double-tap can't end the session. */}
            <button type="button" className={`${styles.action} ${styles.primary}`} onClick={finish}>
              Finish
            </button>
            <button type="button" className={styles.action} onClick={() => setConfirming(false)} autoFocus>
              Keep going
            </button>
          </div>
        ) : (
          <>
            <Link to="/" className={styles.back} aria-label="Back to home">
              <span aria-hidden="true">←</span>
            </Link>
            <div className={styles.title}>
              <h1 className={styles.name}>{preset.name}</h1>
              <p className={styles.count}>
                {climbs.length} {climbs.length === 1 ? 'climb' : 'climbs'}
              </p>
            </div>
            <button
              type="button"
              className={styles.action}
              onClick={() => (climbs.length ? setConfirming(true) : finish())}
            >
              Finish
            </button>
          </>
        )}
      </header>

      {error && (
        <p className={styles.error} role="alert">
          {SAVE_ERROR}
        </p>
      )}

      <section className={styles.log}>
        <ol ref={listRef} className={styles.list} aria-label="Logged climbs">
          {latest && (
            <li key={latest.id} className={`${styles.latest} ${latest.id === freshId ? styles.fresh : ''}`}>
              <div className={styles.latestInfo}>
                <span className={styles.latestGrade}>{formatGrade(latest.grade)}</span>
                <time className={styles.time}>{formatTime(latest.loggedAt)}</time>
              </div>
              <button type="button" className={styles.undo} onClick={removeLast} aria-label="Remove last climb" title="Remove last climb">
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </li>
          )}
          {earlier.map((climb) => (
            <li key={climb.id} className={styles.item}>
              <span className={styles.itemGrade}>{formatGrade(climb.grade)}</span>
              <time className={styles.time}>{formatTime(climb.loggedAt)}</time>
            </li>
          ))}
        </ol>
        {!latest && <p className={styles.empty}>Tap a grade to log a climb</p>}
      </section>

      <div className={styles.grid} role="group" aria-label="Log a grade">
        <button
          type="button"
          className={`${styles.shift} ${styles.shiftEasier}`}
          aria-label="Show easier grades"
          onClick={() => setStart(easierStart(start))}
          disabled={start === 0}
        >
          <span aria-hidden="true">←</span>
        </button>
        {Array.from({ length: KEYPAD_SIZE }, (_, slot) => start + slot).map((grade, slot) => (
          <button
            key={slot}
            type="button"
            className={styles.grade}
            aria-label={`Log ${formatGrade(grade)}`}
            onClick={() => log(grade)}
          >
            {formatGrade(grade)}
          </button>
        ))}
        <button
          type="button"
          className={`${styles.shift} ${styles.shiftHarder}`}
          aria-label="Show harder grades"
          onClick={() => setStart(harderStart(start))}
          disabled={start === MAX_START}
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <p className={styles.srOnly} aria-live="polite">
        {announcement}
      </p>
    </main>
  )
}
