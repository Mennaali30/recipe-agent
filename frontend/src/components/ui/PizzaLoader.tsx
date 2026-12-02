import { useId, type ComponentProps } from 'react'
import { cn } from '@/lib/cn'

const SIZES = { sm: 24, md: 64, lg: 200 } as const

type PizzaLoaderProps = Omit<ComponentProps<'svg'>, 'children'> & {
  /** sm = inside buttons/chat, md = cards, lg = full screen */
  size?: keyof typeof SIZES | number
  /** Screen-reader text. When set, the loader is announced as a status. */
  label?: string
  /** Draw a faint plate under the pizza (nice on big sizes). */
  withPlate?: boolean
}

// Pepperoni positions in the 120x120 view box.
const PEPPERONI = [
  [60, 27],
  [86, 42],
  [90, 70],
  [68, 91],
  [40, 88],
  [28, 62],
  [38, 38],
  [62, 62],
] as const
const OLIVES = [
  [74, 32],
  [76, 76],
  [46, 76],
  [44, 52],
  [80, 58],
] as const

/** Slice i covers 45° starting at 12 o'clock; each slice is nudged outward so gaps show. */
function slicePath(i: number): string {
  const r = 56
  const a0 = ((i * 45 - 90) * Math.PI) / 180
  const a1 = (((i + 1) * 45 - 90) * Math.PI) / 180
  const p = (a: number) =>
    `${(60 + r * Math.cos(a)).toFixed(2)} ${(60 + r * Math.sin(a)).toFixed(2)}`
  return `M60 60L${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}Z`
}
function sliceOffset(i: number): string {
  const a = ((i * 45 + 22.5 - 90) * Math.PI) / 180
  return `translate(${(Math.cos(a) * 1.4).toFixed(2)} ${(Math.sin(a) * 1.4).toFixed(2)})`
}
const SLICES = Array.from({ length: 8 }, (_, i) => ({
  i,
  path: slicePath(i),
  offset: sliceOffset(i),
}))

/**
 * The app's loading indicator: a pizza whose slices appear one by one, then get "eaten".
 * Respects prefers-reduced-motion (shows a whole, still pizza).
 *
 * @example <PizzaLoader size="lg" label="بنجهزلك الوصفات" />
 * @example <Button loading>حفظ</Button>  // uses the small size internally
 */
export function PizzaLoader({
  size = 'md',
  label,
  withPlate = false,
  className,
  ...rest
}: PizzaLoaderProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const px = typeof size === 'number' ? size : SIZES[size]
  const id = (name: string) => `pz-${uid}-${name}`

  return (
    <svg
      viewBox="0 0 120 120"
      width={px}
      height={px}
      className={cn('shrink-0 overflow-visible', className)}
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...rest}
    >
      <defs>
        <radialGradient id={id('crust')} cx="50%" cy="50%" r="50%">
          <stop offset="80%" stopColor="#E7B26A" />
          <stop offset="93%" stopColor="#D08F45" />
          <stop offset="100%" stopColor="#B0702F" />
        </radialGradient>
        <radialGradient id={id('cheese')} cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FBE2A0" />
          <stop offset="100%" stopColor="#F0BE57" />
        </radialGradient>
        <g id={id('full')}>
          <circle cx="60" cy="60" r="54" fill={`url(#${id('crust')})`} />
          <circle cx="60" cy="60" r="46.5" fill="#C2402A" />
          <circle cx="60" cy="60" r="44.5" fill={`url(#${id('cheese')})`} />
          <g fill="#FCE9B6" opacity=".75">
            <circle cx="48" cy="34" r="5" />
            <circle cx="80" cy="52" r="4" />
            <circle cx="40" cy="70" r="6" />
            <circle cx="70" cy="84" r="4.5" />
          </g>
          {PEPPERONI.map(([x, y]) => (
            <g key={`p-${x}-${y}`}>
              <circle cx={x} cy={y} r="6.6" fill="#9E2C22" />
              <circle cx={x} cy={y} r="4.8" fill="#BC3A2B" />
              <circle cx={x - 2} cy={y - 2} r="1.6" fill="#fff" opacity=".28" />
            </g>
          ))}
          <g fill="none" stroke="#2A221C" strokeWidth="2">
            {OLIVES.map(([x, y]) => (
              <circle key={`o-${x}-${y}`} cx={x} cy={y} r="2.6" />
            ))}
          </g>
          <g fill="#3E8E4F">
            <ellipse cx="50" cy="56" rx="4.5" ry="2.2" transform="rotate(-30 50 56)" />
            <ellipse cx="72" cy="48" rx="4.5" ry="2.2" transform="rotate(40 72 48)" />
            <ellipse cx="56" cy="80" rx="4.5" ry="2.2" transform="rotate(10 56 80)" />
          </g>
        </g>
        {SLICES.map((s) => (
          <clipPath key={s.i} id={id(`w${s.i}`)}>
            <path d={s.path} />
          </clipPath>
        ))}
      </defs>

      {withPlate && (
        <circle cx="60" cy="60" r="59" className="fill-surface/70 stroke-line" strokeWidth="1" />
      )}
      <g className="pizza-spin">
        {SLICES.map((s) => (
          <g key={s.i} className="pizza-slice" style={{ ['--slice' as string]: s.i }}>
            <g transform={s.offset}>
              <use href={`#${id('full')}`} clipPath={`url(#${id(`w${s.i}`)})`} />
            </g>
          </g>
        ))}
      </g>
    </svg>
  )
}
