import { useMutation } from '@tanstack/react-query'
import { MailCheck } from 'lucide-react'
import { Button } from '@/components/ui'
import { errorMessage } from '@/lib/api'
import { authApi } from '../api/authApi'
import { DevLinkNotice } from './DevLinkNotice'
import { FormAlert } from './FormAlert'

/**
 * "Send the confirmation email again" for a known email.
 * The server answers the same for any email, so the message never reveals accounts.
 */
export function ResendVerification({ email }: { email: string }) {
  const resend = useMutation({ mutationFn: () => authApi.resendVerification({ email }) })

  if (resend.isSuccess) {
    return (
      <div className="flex flex-col gap-3">
        <FormAlert tone="success">
          لو الإيميل <b dir="ltr">{email}</b> عليه حساب لسه متأكدش، هيوصله لينك تأكيد جديد.
        </FormAlert>
        <DevLinkNotice link={resend.data.dev_link} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {resend.isError && <FormAlert>{errorMessage(resend.error)}</FormAlert>}
      <Button variant="secondary" loading={resend.isPending} onClick={() => resend.mutate()}>
        <MailCheck aria-hidden />
        ابعتلي لينك التأكيد تاني
      </Button>
    </div>
  )
}
