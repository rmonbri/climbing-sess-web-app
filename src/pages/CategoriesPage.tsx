import { Link } from 'react-router'
import { formatTime } from '../lib/format'
import { CATEGORIES } from '../lib/presets'
import { getActiveSession } from '../lib/storage'
import styles from './CategoriesPage.module.css'

export default function CategoriesPage() {
  const active = getActiveSession()
  const count = active?.climbs.length ?? 0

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
        {CATEGORIES.map((category) => (
          <li key={category.id}>
            <Link className={styles.card} to={`/category/${category.id}`}>
              <span className={styles.cardName}>{category.name}</span>
              <span className={styles.muted}>{category.description}</span>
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
