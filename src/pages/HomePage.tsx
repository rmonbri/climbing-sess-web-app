import { Link } from 'react-router'
import { formatTime } from '../lib/format'
import { PRESETS } from '../lib/presets'
import { getActiveSession } from '../lib/storage'
import styles from './HomePage.module.css'

export default function HomePage() {
  const active = getActiveSession()
  const count = active?.climbs.length ?? 0
  // Opening the active preset resumes it, so the resume card replaces its regular card.
  const presets = PRESETS.filter((preset) => count === 0 || preset.id !== active?.presetId)

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Climbing Sessions</h1>

      {active && count > 0 && (
        <Link className={styles.resume} to={`/session/${active.presetId}`}>
          <span className={styles.cardName}>Resume session</span>
          <span>
            {count} {count === 1 ? 'climb' : 'climbs'}, started {formatTime(active.startedAt)}
          </span>
        </Link>
      )}

      <ul className={styles.list}>
        {presets.map((preset) => (
          <li key={preset.id}>
            <Link className={styles.card} to={`/session/${preset.id}`}>
              <span className={styles.cardName}>{preset.name}</span>
              <span className={styles.muted}>{preset.description}</span>
            </Link>
          </li>
        ))}
      </ul>

      <Link className={styles.history} to="/history">
        History
      </Link>
    </main>
  )
}
