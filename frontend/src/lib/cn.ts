import { clsx, type ClassValue } from 'clsx'

/** Join class names, skipping falsy values. `cn('a', isOn && 'b')` */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs)
}
