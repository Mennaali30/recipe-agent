import { Apple } from 'lucide-react'
import { Card } from '@/components/ui'
import type { Nutrition } from '@/types/api'

const ROWS: { key: keyof Nutrition; label: string; unit: string }[] = [
  { key: 'calories', label: 'سعرات', unit: '' },
  { key: 'protein_g', label: 'بروتين', unit: 'جم' },
  { key: 'carbs_g', label: 'كربوهيدرات', unit: 'جم' },
  { key: 'fat_g', label: 'دهون', unit: 'جم' },
  { key: 'sugar_g', label: 'سكر', unit: 'جم' },
]

/** Per-serving nutrition (approximate). Unknown values are left out, never guessed. */
export function NutritionPanel({ nutrition }: { nutrition: Nutrition }) {
  const rows = ROWS.filter((r) => nutrition[r.key] != null)
  if (!rows.length) return null
  return (
    <Card>
      <Card.Header>
        <Card.Title>
          <Apple aria-hidden />
          القيمة الغذائية للفرد
        </Card.Title>
      </Card.Header>
      <Card.Body>
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {rows.map(({ key, label, unit }) => (
            <div key={key} className="rounded-xl bg-surface-2/80 px-3 py-2.5">
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="font-display text-xl font-semibold tabular">
                {Math.round(nutrition[key] ?? 0)}{' '}
                <span className="font-sans text-xs font-medium text-muted">{unit}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-muted">قيم تقريبية من بيانات الوصفة.</p>
      </Card.Body>
    </Card>
  )
}
