import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

type IconButtonProps = Omit<ComponentProps<'button'>, 'aria-label'> & {
  /** Required: icon-only buttons need a text label for screen readers (also shown as a tooltip). */
  label: string
  size?: 'sm' | 'md'
}

/**
 * Round button that holds one icon.
 * @example <IconButton label="احفظ الوصفة" onClick={save}><Bookmark /></IconButton>
 */
export function IconButton({
  label,
  size = 'md',
  type = 'button',
  className,
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-full border border-line bg-surface/80 text-fg transition',
        'hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-60',
        size === 'md' ? 'size-10 [&_svg]:size-[18px]' : 'size-8 [&_svg]:size-4',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
