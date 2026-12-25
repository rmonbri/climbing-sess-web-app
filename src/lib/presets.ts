import type { Category, Preset } from './types'

export const CATEGORIES: Category[] = [
  {
    id: 'climbing',
    name: 'Climbing',
    description: 'Log what you climb on the wall',
    presets: [
      {
        id: 'grade-logger',
        name: 'Grade logger',
        description: 'Tap a V-grade after each climb',
      },
    ],
  },
]

export function findCategory(id: string | undefined): Category | undefined {
  return CATEGORIES.find((c) => c.id === id)
}

export function findPreset(id: string | undefined): Preset | undefined {
  return CATEGORIES.flatMap((c) => c.presets).find((p) => p.id === id)
}
