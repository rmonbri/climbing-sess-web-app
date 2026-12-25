import { Link } from 'react-router'
import { formatDate, formatDuration, formatGrade, formatTime, gradeCounts } from '../lib/format'
import { getHistory } from '../lib/storage'
import type { Session } from '../lib/types'
import styles from './HistoryPage.module.css'

function SummaryCard({ session }: { session: Session }) {
  const counts = gradeCounts(session.climbs)
  const endedAt = session.endedAt ?? session.startedAt

  return (
    <li className={styles.card}>
      <h2 className={styles.cardName}>
        {formatDate(session.startedAt)}, {formatTime(session.startedAt)}
      </h2>
      <p className={styles.muted}>{formatDuration(endedAt - session.startedAt)}</p>
      <p>
        {session.climbs.length} {session.climbs.length === 1 ? 'climb' : 'climbs'}
        {counts.length > 0 && `, hardest ${formatGrade(counts[0].grade)}`}
      </p>
      <ul className={styles.chips} aria-label="Climbs per grade">
        {counts.map(({ grade, count }) => (
          <li key={grade} className={styles.chip}>
            {formatGrade(grade)} ×{count}
          </li>
        ))}
      </ul>
    </li>
  )
}

export default function HistoryPage() {
  const history = getHistory()

  return (
    <main className={styles.page}>
      <Link className={styles.back} to="/">
        Back
      </Link>
      <h1 className={styles.title}>History</h1>

      {history.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.muted}>No sessions yet</p>
          <Link className={styles.start} to="/">
            Start a session
          </Link>
        </div>
      ) : (
        <ul className={styles.list}>
          {history.map((session) => (
            <SummaryCard key={session.id} session={session} />
          ))}
        </ul>
      )}
    </main>
  )
}
