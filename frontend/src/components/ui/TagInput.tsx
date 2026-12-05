import { useId, useState, type KeyboardEvent } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

type TagInputProps = {
  label: string
  values: string[]
  onChange: (values: string[]) => void
  placeholder?: string
  hint?: string
  /** chip colour */
  tone?: 'have' | 'avoid'
  max?: number
}

/** Split typed text on commas (Arabic "،" too) and new lines. */
function splitTags(text: string): string[] {
  return text
    .split(/[,،\n]/)
    .map((t) => t.trim())
    .filter(Boolean)
}

/**
 * Text field that turns words into removable chips (Enter, comma or "،" adds one;
 * Backspace on an empty field removes the last). Duplicates are ignored.
 *
 * @example <TagInput label="المكونات" values={items} onChange={setItems} />
 */
export function TagInput({
  label,
  values,
  onChange,
  placeholder,
  hint,
  tone = 'have',
  max = 20,
}: TagInputProps) {
  const id = useId()
  const [draft, setDraft] = useState('')

  function add(text: string) {
    const next = [...values]
    for (const tag of splitTags(text)) {
      if (next.length >= max) break
      if (!next.some((v) => v.toLowerCase() === tag.toLowerCase())) next.push(tag)
    }
    onChange(next)
    setDraft('')
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if ((e.key === 'Enter' || e.key === ',' || e.key === '،') && !e.nativeEvent.isComposing) {
      if (draft.trim()) {
        e.preventDefault()
        add(draft)
      }
    } else if (e.key === 'Backspace' && !draft && values.length) {
      onChange(values.slice(0, -1))
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold">
        {label}
      </label>
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-field border-[1.5px] border-line bg-surface px-2 py-1.5 transition focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/18">
        {values.map((v) => (
          <span
            key={v}
            className={cn(
              'inline-flex items-center gap-1 rounded-full py-1 ps-2.5 pe-1 text-[13px] font-medium',
              tone === 'have' ? 'bg-tertiary/14 text-tertiary-ink' : 'bg-bad/12 text-bad-ink',
            )}
          >
            {v}
            <button
              type="button"
              aria-label={`شيل ${v}`}
              onClick={() => onChange(values.filter((x) => x !== v))}
              className="grid size-5 place-items-center rounded-full hover:bg-black/10"
            >
              <X className="size-3" aria-hidden />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => draft.trim() && add(draft)}
          placeholder={values.length ? '' : placeholder}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="h-8 min-w-24 flex-1 bg-transparent px-1 text-fg outline-none placeholder:text-muted/70"
        />
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  )
}
