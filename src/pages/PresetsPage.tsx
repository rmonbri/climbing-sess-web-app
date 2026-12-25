import { Link, Navigate, useParams } from 'react-router'
import { findCategory } from '../lib/presets'
import styles from './PresetsPage.module.css'

export default function PresetsPage() {
  const { categoryId } = useParams()
  const category = findCategory(categoryId)

  if (!category) return <Navigate to="/" replace />

  return (
    <main className={styles.page}>
      <Link className={styles.back} to="/">
        Back
      </Link>
      <h1 className={styles.title}>{category.name}</h1>
      <ul className={styles.list}>
        {category.presets.map((preset) => (
          <li key={preset.id}>
            <Link className={styles.card} to={`/session/${preset.id}`}>
              <span className={styles.cardName}>{preset.name}</span>
              <span className={styles.muted}>{preset.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
