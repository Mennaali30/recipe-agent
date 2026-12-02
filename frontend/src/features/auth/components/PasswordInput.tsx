import { useState, type ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { IconButton, Input } from '@/components/ui'

type PasswordInputProps = Omit<ComponentProps<typeof Input>, 'type' | 'endSlot'>

/** Password field with a show / hide button. */
export function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      dir="ltr"
      endSlot={
        <IconButton
          size="sm"
          label={visible ? 'اخفي الباسورد' : 'اظهر الباسورد'}
          className="border-0 bg-transparent text-muted hover:text-fg"
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </IconButton>
      }
    />
  )
}
