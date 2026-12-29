import {
  Ban,
  CheckCircle2,
  Circle,
  CircleDashed,
  CircleSlash2,
  Eye,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import type { Level, Outcome, Priority, Status, Tier } from '../types'

interface Look {
  icon: LucideIcon
  color: string
}

// Colour never stands alone: an icon and a word always come with it.
export const TIER_LOOK: Record<Tier, Look> = {
  prohibited: { icon: Ban, color: 'var(--critical)' },
  high: { icon: TriangleAlert, color: 'var(--high)' },
  limited: { icon: Eye, color: 'var(--moderate)' },
  minimal: { icon: CheckCircle2, color: 'var(--strong)' },
  'out-of-scope': { icon: CircleSlash2, color: 'var(--muted)' },
}

export const STATUS_LOOK: Record<Status, Look> = {
  'not-started': { icon: Circle, color: 'var(--critical)' },
  'in-progress': { icon: CircleDashed, color: 'var(--moderate)' },
  implemented: { icon: CheckCircle2, color: 'var(--strong)' },
}

export const OUTCOME_LOOK: Record<Outcome, Look> = {
  succeeds: { icon: ShieldX, color: 'var(--critical)' },
  reduced: { icon: ShieldAlert, color: 'var(--moderate)' },
  stopped: { icon: ShieldCheck, color: 'var(--strong)' },
}

export const PRIORITY_COLOR: Record<Priority, string> = {
  first: 'var(--critical)',
  next: 'var(--high)',
  later: 'var(--muted)',
}

export const LEVEL_COLOR: Record<Level, string> = {
  gaps: 'var(--critical)',
  partial: 'var(--moderate)',
  strong: 'var(--strong)',
}

export const tint = (color: string, percent = 14) =>
  `color-mix(in srgb, ${color} ${percent}%, var(--panel))`

/** Shared look of radio and checkbox cards. */
export const CHOICE =
  'relative flex cursor-pointer gap-3 rounded-md border border-line-strong transition-colors hover:bg-raised has-checked:border-ink has-checked:bg-raised has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink'
