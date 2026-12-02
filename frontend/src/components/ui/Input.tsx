import { useId, type ComponentProps, type ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'

type InputProps = Omit<ComponentProps<'input'>, 'id'> & {
  label: string
  /** shown under the field in muted text */
  hint?: ReactNode
  /** shown under the field in red; also marks the field invalid */
  error?: string
  /** element inside the field at the end (e.g. a show-password button) */
  endSlot?: ReactNode
}

/**
 * Labelled text input with hint and error. Works with <form action> and FormData (pass `name`).
 * @example <Input label="الإيميل" name="email" type="email" dir="ltr" error={err} />
 */
export function Input({ label, hint, error, endSlot, className, ...rest }: InputProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-11 w-full rounded-field border-[1.5px] border-line bg-surface px-3 text-fg transition outline-none',
            'placeholder:text-muted/70 focus:border-primary focus:ring-4 focus:ring-primary/18',
            error && 'border-bad focus:border-bad focus:ring-bad/15',
            endSlot && 'pe-11',
            className,
          )}
          {...rest}
        />
        {endSlot && <div className="absolute inset-y-0 end-1.5 flex items-center">{endSlot}</div>}
      </div>
      {hint && !error && (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          className="flex items-center gap-1.5 text-[12.5px] text-bad-ink"
          role="alert"
        >
          <CircleAlert className="size-3.5" aria-hidden />
          {error}
        </p>
      )}
    </div>
  )
}
