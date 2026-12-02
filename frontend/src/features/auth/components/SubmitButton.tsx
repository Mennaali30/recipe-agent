import type { ComponentProps } from 'react'
import { useFormStatus } from 'react-dom'
import { Button } from '@/components/ui'

/** Submit button that shows the pizza loader while its <form action> is running. */
export function SubmitButton(props: Omit<ComponentProps<typeof Button>, 'type' | 'loading'>) {
  const { pending } = useFormStatus()
  return <Button size="lg" block {...props} type="submit" loading={pending} />
}
