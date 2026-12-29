/** Decorative: the same numbers are always written next to it. */
export function ProgressBar({ value, total }: { value: number; total: number }) {
  return (
    <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-raised">
      <div
        className="h-full rounded-full bg-ink transition-[width]"
        style={{ width: `${(value / total) * 100}%` }}
      />
    </div>
  )
}
