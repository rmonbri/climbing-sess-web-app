import type { Preset } from './types'

export const PRESETS: Preset[] = [
  {
    id: 'grade-logger',
    name: 'Grade logger',
    description: 'Tap a V-grade after each climb',
  },
]

export function findPreset(id: string | undefined): Preset | undefined {
  return PRESETS.find((p) => p.id === id)
}
