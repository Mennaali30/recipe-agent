import { useId, type ComponentProps } from 'react'
import { cn } from '@/lib/cn'

type ChefAvatarProps = ComponentProps<'svg'> & {
  /** width and height in px (a size class in `className` wins, so it also works as a nav icon) */
  size?: number
}

/**
 * The account picture: a cheerful chef with a tall hat, a big curled mustache, a red
 * neckerchief and a double-buttoned white jacket, on saffron (soft gradients for depth).
 * Decorative (aria-hidden); put the account name next to it as text. Also the "حسابي" nav icon.
 *
 * @example <ChefAvatar size={44} />
 */
export function ChefAvatar({ size = 44, className, ...rest }: ChefAvatarProps) {
  // gradient ids must be unique per instance (the avatar can appear twice on a page)
  const id = useId().replace(/:/g, '')
  const g = (name: string) => `${id}-${name}`
  const url = (name: string) => `url(#${g(name)})`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden
      {...rest}
      className={cn('shrink-0 rounded-[30%] shadow-soft', className)}
    >
      <defs>
        <linearGradient id={g('bg')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9a441" />
          <stop offset="1" stopColor="#b57f22" />
        </linearGradient>
        <linearGradient id={g('hat')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".6" stopColor="#eef0f2" />
          <stop offset="1" stopColor="#cfd3d8" />
        </linearGradient>
        <linearGradient id={g('band')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f5f7" />
          <stop offset="1" stopColor="#d9dce0" />
        </linearGradient>
        <radialGradient id={g('skin')} cx=".45" cy=".4" r=".7">
          <stop offset="0" stopColor="#ffd9bd" />
          <stop offset=".7" stopColor="#f4bf98" />
          <stop offset="1" stopColor="#e3a47c" />
        </radialGradient>
        <radialGradient id={g('nose')} cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#ffc6a6" />
          <stop offset="1" stopColor="#e89a78" />
        </radialGradient>
        <linearGradient id={g('jacket')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d6dade" />
        </linearGradient>
        <linearGradient id={g('red')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ef4b3c" />
          <stop offset="1" stopColor="#c72a1f" />
        </linearGradient>
        <linearGradient id={g('stache')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a3427" />
          <stop offset="1" stopColor="#2a1c14" />
        </linearGradient>
        <clipPath id={g('clip')}>
          <rect width="48" height="48" rx="14" />
        </clipPath>
      </defs>

      <g clipPath={url('clip')}>
        <rect width="48" height="48" fill={url('bg')} />
        {/* jacket with double buttons */}
        <path d="M7 48c.6-6.5 5-10.4 11-11.6h12c6 1.2 10.4 5.1 11 11.6z" fill={url('jacket')} />
        <circle cx="19.2" cy="44" r=".75" fill="#1f1f22" />
        <circle cx="28.8" cy="44" r=".75" fill="#1f1f22" />
        <circle cx="18.2" cy="40.6" r=".7" fill="#1f1f22" />
        <circle cx="29.8" cy="40.6" r=".7" fill="#1f1f22" />
        {/* red neckerchief */}
        <path
          d="M17 36.2c2.2 1.4 4.6 2 7 2s4.8-.6 7-2l.6 1.6c-2.4 1.8-5 2.6-7.6 2.6s-5.2-.8-7.6-2.6z"
          fill={url('red')}
        />
        <path d="M24 38.6l-2.6 5.6 2.6-1.6 2.6 1.6z" fill="#d8352a" />
        <ellipse cx="24" cy="38.9" rx="1.6" ry="1.2" fill="#e63f31" />
        {/* ears */}
        <ellipse cx="14.6" cy="27.2" rx="2" ry="2.6" fill="#eeb08a" />
        <ellipse cx="33.4" cy="27.2" rx="2" ry="2.6" fill="#eeb08a" />
        <ellipse cx="14.9" cy="27.3" rx=".9" ry="1.4" fill="#dd9670" />
        <ellipse cx="33.1" cy="27.3" rx=".9" ry="1.4" fill="#dd9670" />
        {/* head */}
        <path
          d="M15.4 22c0-2 1-3 2.6-3h12c1.6 0 2.6 1 2.6 3v7.4c0 5.2-3.9 8.4-8.6 8.4s-8.6-3.2-8.6-8.4z"
          fill={url('skin')}
        />
        {/* tall smooth hat */}
        <path
          d="M15.4 15.4C14.2 10.6 15 5 19.2 3.6c2.6-.9 7-.9 9.6 0 4.2 1.4 5 7 3.8 11.8z"
          fill={url('hat')}
        />
        <path
          d="M21.2 5.2c-1.6 2.4-1.8 6.2-1.2 9.6M27.4 5c.8 2.6.9 6.4.2 9.8"
          stroke="#c9ced4"
          strokeWidth=".7"
          fill="none"
          strokeLinecap="round"
          opacity=".8"
        />
        <path d="M15.6 15h16.8v5.4H15.6z" fill={url('band')} />
        <path d="M15.6 20.4h16.8" stroke="#b9bec5" strokeWidth=".5" />
        {/* thick brows */}
        <path
          d="M18.4 23.4c.9-1.3 2.9-1.6 4-.6-.9-.2-2.4 0-3.3.9z"
          fill="#2a1c14"
          stroke="#2a1c14"
          strokeWidth=".6"
          strokeLinejoin="round"
        />
        <path
          d="M29.6 23.4c-.9-1.3-2.9-1.6-4-.6.9-.2 2.4 0 3.3.9z"
          fill="#2a1c14"
          stroke="#2a1c14"
          strokeWidth=".6"
          strokeLinejoin="round"
        />
        {/* eyes */}
        <ellipse cx="20.6" cy="26" rx="1.6" ry="1.85" fill="#fff" />
        <ellipse cx="27.4" cy="26" rx="1.6" ry="1.85" fill="#fff" />
        <circle cx="21" cy="26.2" r="1.05" fill="#4a2a17" />
        <circle cx="27.8" cy="26.2" r="1.05" fill="#4a2a17" />
        <circle cx="21" cy="26.2" r=".5" fill="#120a06" />
        <circle cx="27.8" cy="26.2" r=".5" fill="#120a06" />
        <circle cx="21.35" cy="25.75" r=".32" fill="#fff" />
        <circle cx="28.15" cy="25.75" r=".32" fill="#fff" />
        {/* open smile */}
        <path d="M20.2 32.1c1.1 3 6.5 3 7.6 0-2.5.7-5.1.7-7.6 0z" fill="#7a2a22" />
        <path d="M20.6 32.25c2.2.55 4.6.55 6.8 0l-.35.9c-2.05.45-4.05.45-6.1 0z" fill="#fff" />
        {/* round nose */}
        <ellipse cx="24" cy="29" rx="2.2" ry="1.9" fill={url('nose')} />
        <ellipse cx="23.3" cy="28.4" rx=".6" ry=".45" fill="#fff" opacity=".45" />
        {/* big curled mustache */}
        <path
          d="M24 30.4c-1.4-1.2-3.6-1.5-5.6-.7-1.4.6-2.3 1.5-3.5 1.4-.7 0-1.1-.5-1.2-1.1-.4 1.6.6 3 2.3 3.3 2.2.4 4.2-.4 5.5-1.3.9-.6 1.8-1 2.5-1 .7 0 1.6.4 2.5 1 1.3.9 3.3 1.7 5.5 1.3 1.7-.3 2.7-1.7 2.3-3.3-.1.6-.5 1.1-1.2 1.1-1.2.1-2.1-.8-3.5-1.4-2-.8-4.2-.5-5.6.7z"
          fill={url('stache')}
        />
        <path
          d="M17 30.9c1.6-.5 3.4-.4 5 .4M31 30.9c-1.6-.5-3.4-.4-5 .4"
          stroke="#6b4c3a"
          strokeWidth=".35"
          fill="none"
          opacity=".7"
        />
      </g>
    </svg>
  )
}
