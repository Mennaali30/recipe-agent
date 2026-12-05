import type { ComponentProps } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'

/** Inline text link in the accent colour. */
export function AuthLink({ className, ...rest }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn('font-semibold text-primary-ink underline-offset-4 hover:underline', className)}
      {...rest}
    />
  )
}
