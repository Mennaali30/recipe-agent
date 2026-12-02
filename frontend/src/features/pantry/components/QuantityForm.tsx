import { useId, useState } from 'react'
import { Check, X } from 'lucide-react'
import { Button } from '@/components/ui'

type QuantityFormProps = {
  title: string
  submitLabel: string
  units: readonly { value: string; label: string }[]
  defaultUnit: string
  /** "set to exactly 0" is allowed (it empties the item); "use 0" is not */
  allowZero?: boolean
  pending: boolean
  error?: string
  onSubmit: (quantity: number, unit: string) => void
  onCancel: () => void
}

/** Small inline form: a number and a unit. Used for "I used some" and "set the amount". */
export function QuantityForm({
  title,
  submitLabel,
  units,
  defaultUnit,
  allowZero = false,
  pending,
  error,
  onSubmit,
  onCancel,
}: QuantityFormProps) {
  const id = useId()
  const [value, setValue] = useState('')
  const [unit, setUnit] = useState(defaultUnit)
  const quantity = Number(value.replace(',', '.'))
  const valid =
    value.trim() !== '' && Number.isFinite(quantity) && (allowZero ? quantity >= 0 : quantity > 0)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (valid) onSubmit(quantity, unit)
      }}
      className="flex flex-col gap-2.5 rounded-2xl bg-surface-2/80 p-3"
    >
      <label htmlFor={`${id}-q`} className="text-[13px] font-semibold">
        {title}
      </label>
      <div className="flex gap-2">
        <input
          id={`${id}-q`}
          inputMode="decimal"
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="الكمية"
          dir="ltr"
          className="h-10 w-24 min-w-0 rounded-field border-[1.5px] border-line bg-surface px-3 text-fg tabular outline-none focus:border-primary focus:ring-4 focus:ring-primary/18"
        />
        <label htmlFor={`${id}-u`} className="sr-only">
          الوحدة
        </label>
        <select
          id={`${id}-u`}
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          className="h-10 min-w-0 flex-1 rounded-field border-[1.5px] border-line bg-surface px-2 text-fg outline-none focus:border-primary"
        >
          {units.map((u) => (
            <option key={u.value} value={u.value}>
              {u.label}
            </option>
          ))}
        </select>
      </div>
      {error && (
        <p role="alert" className="text-[12.5px] text-bad-ink">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" size="sm" loading={pending} disabled={!valid} className="flex-1">
          <Check aria-hidden />
          {submitLabel}
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>
          <X aria-hidden />
          إلغاء
        </Button>
      </div>
    </form>
  )
}
