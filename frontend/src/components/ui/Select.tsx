import { useId, type ComponentProps } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'

type SelectProps = Omit<ComponentProps<'select'>, 'id'> & {
  label: string
  options: readonly { value: string; label: string }[]
}

/**
 * Labelled native <select> (keyboard and screen readers work out of the box).
 * @example <Select label="الوقت" value={t} onChange={e => setT(e.target.value)} options={TIMES} />
 */
export function Select({ label, options, className, ...rest }: SelectProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className={cn(
            'h-11 w-full appearance-none rounded-field border-[1.5px] border-line bg-surface ps-3 pe-9 text-fg transition outline-none',
            'focus:border-primary focus:ring-4 focus:ring-primary/18',
            className,
          )}
          {...rest}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute inset-y-0 end-3 my-auto size-4 text-muted"
          aria-hidden
        />
      </div>
    </div>
  )
}
