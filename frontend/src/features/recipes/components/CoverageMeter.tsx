/** "You have 4 of 6 ingredients" with a bar (salt, oil and water are not counted by the backend). */
export function CoverageMeter({ have, missing }: { have: number; missing: number }) {
  const total = have + missing
  if (!total) return null
  const pct = Math.round((have / total) * 100)
  const tone = pct === 100 ? 'bg-ok' : pct >= 60 ? 'bg-tertiary' : 'bg-warn'
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-xs">
        <span className="font-semibold">
          عندك <span className="tabular">{have}</span> من <span className="tabular">{total}</span>{' '}
          مكونات
        </span>
        <span className="text-muted tabular">{pct}%</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-surface-2"
        role="meter"
        aria-label="نسبة المكونات اللي عندك"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
