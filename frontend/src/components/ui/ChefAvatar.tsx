import { cn } from '@/lib/cn'

type ChefAvatarProps = {
  /** width and height in px */
  size?: number
  className?: string
}

/**
 * The account picture: a smiling chef with a curled mustache and a tall hat, on saffron.
 * Decorative (aria-hidden); put the account name next to it as text.
 *
 * @example <ChefAvatar size={44} />
 */
export function ChefAvatar({ size = 44, className }: ChefAvatarProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden
      className={cn('shrink-0 rounded-[30%] shadow-soft', className)}
    >
      <rect width="48" height="48" rx="14" fill="#c9922b" />
      {/* jacket */}
      <path d="M10 48c1-7 6-10.5 14-10.5S37 41 38 48z" fill="#fffaf2" />
      <path d="M24 37.5v10.5" stroke="#e6d9c4" strokeWidth="1" />
      <circle cx="21.2" cy="42.5" r=".9" fill="#c9922b" />
      <circle cx="26.8" cy="42.5" r=".9" fill="#c9922b" />
      {/* face and ears */}
      <ellipse cx="24" cy="27.5" rx="8.6" ry="9.2" fill="#f3c9a1" />
      <ellipse cx="15.6" cy="28" rx="1.6" ry="2.2" fill="#e8b48a" />
      <ellipse cx="32.4" cy="28" rx="1.6" ry="2.2" fill="#e8b48a" />
      {/* hat */}
      <path d="M16.2 21.5h15.6v-3.6H16.2z" fill="#fffaf2" />
      <path
        d="M16.2 18c-3.6-.4-5.2-3.6-3.6-6.2 1.3-2.1 4-2.5 5.6-1.4.8-3 3.1-4.6 5.8-4.6s5 1.6 5.8 4.6c1.6-1.1 4.3-.7 5.6 1.4 1.6 2.6 0 5.8-3.6 6.2z"
        fill="#ffffff"
      />
      <path
        d="M20 17.6c.2-2 .9-3.4 1.8-4.4M27.8 17.6c-.2-2-.9-3.4-1.8-4.4"
        stroke="#eadfcd"
        strokeWidth=".9"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M16.2 21.5h15.6" stroke="#eadfcd" strokeWidth=".8" />
      {/* eyes and brows */}
      <circle cx="20.6" cy="26.2" r="1.15" fill="#2b2117" />
      <circle cx="27.4" cy="26.2" r="1.15" fill="#2b2117" />
      <path
        d="M18.9 23.9q1.7-1 3.3 0M25.8 23.9q1.7-1 3.3 0"
        stroke="#2b2117"
        strokeWidth=".9"
        fill="none"
        strokeLinecap="round"
      />
      {/* cheeks and nose */}
      <circle cx="18.6" cy="29.6" r="1.4" fill="#ea9f86" opacity=".55" />
      <circle cx="29.4" cy="29.6" r="1.4" fill="#ea9f86" opacity=".55" />
      <path
        d="M24 26.8q1.4 2.6-.2 3.4"
        stroke="#d49a72"
        strokeWidth=".9"
        fill="none"
        strokeLinecap="round"
      />
      {/* curled mustache */}
      <path
        d="M24 31.2c-1.6-1.6-4.6-1.9-6.6-.6-1.3.9-2.6 1-3.4.2.1 2.2 2.5 3.4 5 2.9 2.2-.4 3.8-1.6 5-2.5 1.2.9 2.8 2.1 5 2.5 2.5.5 4.9-.7 5-2.9-.8.8-2.1.7-3.4-.2-2-1.3-5-1-6.6.6z"
        fill="#3b2416"
      />
      {/* smile */}
      <path
        d="M22.3 34.4q1.7 1.1 3.4 0"
        stroke="#a85d48"
        strokeWidth=".9"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  )
}
