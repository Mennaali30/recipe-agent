import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { PizzaLoader } from './PizzaLoader'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Shows the small pizza loader and disables the button. */
  loading?: boolean
  /** Stretch to the container width. */
  block?: boolean
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:brightness-105',
  secondary: 'bg-primary/14 text-primary-ink hover:bg-primary/20',
  ghost: 'border border-line bg-transparent text-fg hover:bg-surface-2/70',
  danger: 'bg-bad text-white hover:brightness-105',
  'danger-ghost': 'border border-bad/40 bg-transparent text-bad-ink hover:bg-bad/8',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 gap-1.5 rounded-[10px] px-3 text-[13px] [&_svg]:size-4',
  md: 'h-11 gap-2 rounded-xl px-4 text-sm [&_svg]:size-4',
  lg: 'h-13 gap-2.5 rounded-2xl px-6 text-base [&_svg]:size-5',
}

/**
 * The app button. Behaves like a native <button> (all its props work).
 *
 * @example <Button onClick={save}>حفظ</Button>
 * @example <Button variant="ghost" size="sm"><Plus />ضيف</Button>
 * @example <Button type="submit" loading={isPending}>دخول</Button>
 */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  block = false,
  type = 'button',
  className,
  disabled,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      data-variant={variant}
      data-size={size}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-semibold whitespace-nowrap transition',
        'active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTS[variant],
        SIZES[size],
        block && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading && <PizzaLoader size={size === 'lg' ? 28 : 22} />}
      {children}
    </button>
  )
}
